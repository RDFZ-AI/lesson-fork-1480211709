<!-- RDFZ lesson integration -->
本仓库采用 standalone 静态接入，直接发布 Git 中完整的根目录 index.html，不使用分析输入中的 HTML 节选覆盖成品。入口自动发布，附属发布文件为空；不发布 src、honglou、文档或配置，也不需要新增构建依赖。

根目录 index.html 是功能完整的单文件旧版成品；honglou 是迁移中的 React 工程，其入口引用未编译 TSX，本次不选用。

保留原有匿名浏览和 localStorage 存储，包括判词解锁、错题、还泪进度及本机反馈。不引入平台登录、身份消息监听或服务端存储。

当前人物对谈使用预置原文与固定话题，没有实际模型调用。本次不启用 runtime 或桥接。后续若增加平台模型，应新增服务端请求处理并打包官方 SDK，在有效请求内调用 runtimeServices.chatCompletion({messages,maxTokens,timeoutMs,signal})，读取返回值的 content；流式调用使用 chatCompletionStream。不得从静态页面直接调用服务端 SDK，也不得缓存请求服务供后台任务复用。

本次未执行构建或浏览器交互测试。
