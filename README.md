# 路遥 Luyao AI

[体验记忆示例](https://insistgang.top/Luyao_AI_Project/) · [进入在线对话](https://insistgang.top/Luyao_AI_Project/#live) · [本地启动](#首次体验与边界) · [部署指南](docs/DEPLOYMENT.md)

路遥是一款带长期记忆和情绪语音的 AI 陪伴应用。试试「面试前夜」里的第二句话——“明天就到周四了，有点紧张。”切换「在示例中记住这件事」，比较路遥是否提起上次的自我介绍。

[![路遥的记忆示例，展示咖啡偏好怎样影响下一次回复](docs/memory-preview.png)](https://insistgang.top/Luyao_AI_Project/)

| 体验方式 | 可以做什么 | 数据去向 |
| --- | --- | --- |
| 记忆示例 | 切换三个情境，对比有无上下文的预写回复 | 可直接打开 `site/index.html`，无需密钥或远端请求 |
| 在线对话 | 点击「进入对话」加载独立服务，可能需要授权 | 对话由远端处理，请勿输入敏感信息 |
| 本地运行 | 调试角色、记忆检索、回复检查和语音合成 | 记忆库在本机，真实推理与语音请求发往 MiniMax |

## 首次体验与边界

本项目展示 Persona → 记忆检索/抽取 → Guardrail → 情绪语音的模块化链路。网页对话和语音需要自己的 MiniMax 凭据；无凭据时仍可启动 API 并查看 `/health`（`degraded`）和 `/docs`，不会生成模拟模型答案。

macOS / Linux 首次启动：

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

在另一终端激活同一环境并运行 `python ui.py`，打开 <http://127.0.0.1:7860>。要启用真实对话，执行 `cp local_settings.example.py local_settings.py`、填入凭据后重启后端。配置缺失不再阻止首次启动；云调用仍会明确提示配置不足。

长期记忆保存在本地 `chroma_db/`；请只使用虚构演示数据。真实模型质量、语音克隆效果及部署在线状态需要单独验证，离线测试不能证明它们。

## 本地配置

项目不要求通过环境变量配置 API Key。先复制公开模板：

~~~powershell
Copy-Item local_settings.example.py local_settings.py
~~~

然后打开 `local_settings.py`，填入自己的 MiniMax 中国区 API Key：

~~~python
MINIMAX_API_KEY = "你的MiniMax API Key"
MINIMAX_API_HOST = "https://api.minimaxi.com"
MINIMAX_CHAT_MODEL = "abab6.5s-chat"
MINIMAX_VOICE_ID = "luyao_voice_v1"
MINIMAX_SPEECH_MODEL = "speech-2.8-hd"
MINIMAX_WHISPER_MODEL = "speech-2.6-hd"
~~~

`local_settings.py` 已加入 `.gitignore`，不会被提交。项目使用 OpenAI Python SDK 调用 MiniMax 官方的 OpenAI 兼容协议；实际请求全部发往 MiniMax：

- 聊天：`https://api.minimaxi.com/v1/chat/completions`
- 语音：`https://api.minimaxi.com/v1/t2a_v2`

## 当前能力

- 一套 MiniMax Key 同时用于聊天、异步记忆抽取、TTS 和声纹克隆。
- 一条模型回复可拆成多条独立聊天气泡，并与同一段语音按时间同步显示。
- 每条回复只调用一次 MiniMax TTS，避免语音重复生成和重复计费。
- 浏览器会话保留显示历史和模型上下文，多轮对话不会丢失旧消息。
- 双轨长期记忆 RAG、异步记忆提取与 Persona Guardrail。

## 安装与运行

~~~powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
~~~

另开一个 PowerShell：

~~~powershell
python ui.py
~~~

浏览器访问 <http://127.0.0.1:7860>，健康检查位于 <http://127.0.0.1:8000/health>。

## 公开部署

GitHub Pages 托管交互示例。配置 `LUYAO_APP_URL` 后可切换到远端 Gradio 服务。构建步骤见[部署指南](docs/DEPLOYMENT.md)，已有服务器也可参考 [ECS 部署](docs/ECS_DEPLOYMENT.md)。

## 从 123.mp4 准备并克隆音色

~~~powershell
python voice.py prepare --input 123.mp4 --output-dir minimax-output/voice-clone
python voice.py clone --audio minimax-output/voice-clone/luyao-clone-48s.wav --voice-id luyao_voice_v1 --prompt-audio minimax-output/voice-clone/luyao-prompt-5s.wav --prompt-text "一直写着，无论阿雾让我等多久，我都不会离开。她等不到你，所以离开了。而我从被创造出来的第一天，就没有离开你这个选项。"
~~~

只应克隆已取得说话人明确授权且拥有使用权的声音。

## 验证

~~~powershell
python -m unittest discover -s tests -v
python test_minimax_all.py
~~~

第一条命令不消耗 API 额度；第二条会实际调用 MiniMax，请在确认额度后手动运行。

前端交互测试使用 `node --test tests/*.test.cjs`。离线测试覆盖示例切换和配置检查，实际对话与音色质量需单独验证。
