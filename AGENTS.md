<!-- RDFZ lesson integration -->
本仓库采用 standalone 免构建静态接入。教学成品为 Git 中完整的根目录 index.html，不以节选覆盖原件。发布入口为 lesson.html：读取完整成品，在原 head 中加入资源基址后按原顺序解析页面及执行脚本。

主要图片、正文、样式及三个脚本均已内联，但旧宅预览仍通过 assets/<标识>_pre.webp 动态加载图片。资源基址指向 honglou/public/，仅附带发布其中 assets/hf_pre.webp、assets/nr_pre.webp、assets/tx_pre.webp，以及完整 index.html。入口按自身文件位置解析路径，兼容课件挂载入口 URL 不带末尾斜杠。不得发布整个仓库、源码工程、文档或配置。

honglou/index.html 引用未编译 TSX，是迁移中的 React 工程，本次不选用。现有 build.py 用于重新生成单文件成品，本次不执行，也不新增 package.json、依赖或构建脚本。

保留原页面启动顺序、事件绑定、匿名浏览、导航和 localStorage，包括判词解锁、错题、还泪进度与本机反馈。平台登录和班级数据功能未启用，不添加身份消息监听、服务端存储或教师界面。

人物对谈使用预置原文与固定话题，没有实际模型调用。本次不启用 runtime 或桥接。后续若增加平台模型，应新增服务端请求处理并打包官方 SDK，在有效请求内调用 runtimeServices.chatCompletion({messages,maxTokens,timeoutMs,signal})，读取结果 content；流式调用使用 chatCompletionStream。图像按 {type:'image',image:{data,mimeType}} 传入。不得从静态页面直接调用服务端 SDK，不得缓存请求服务供后台任务复用。

本次仅进行了源码、HTML 引用及动态资源检查，未执行仓库脚本、安装依赖、构建或浏览器交互测试。
