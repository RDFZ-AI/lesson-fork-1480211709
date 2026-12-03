<!-- RDFZ lesson integration -->
# 本次接入说明

本候选采用 standalone 静态展示，平台登录和班级数据功能未启用。

直接发布 honglou/public，以 lesson.html 为入口，附带 lesson、assets、data 三个专用资源目录。保留完整原页面及相对资源链接，无需构建。根 package.json 的 build 使用 TypeScript 检查及 Vite；React 入口仅嵌入 lesson.html，本配方不经过该包装层。

判词解锁、错题、还泪进度和反馈仍使用原 localStorage，不上传、不宣称已同步，也未按平台学生隔离。同源浏览器原有记录继续按原行为使用，不应视作已验证的学生个人记录。反馈查看方式沿用原页面，不新增教师权限或后台。

shared 接入尚需在原数据操作处增加身份校验，先注册宿主身份消息监听，再读取当前课件挂载根下的 _identity；校验消息来源和同源关系，丢弃身份变化前的迟到响应，并在学生、班级变化或退出时清理各模块内存状态及重读所属记录。匿名展示、翻页和导航应保持可用，不应将页面初始化放入登录回调。

仓库没有模型服务调用；“与人物说话”使用预置原文台词。本候选无需服务端 SDK。将来如增加模型业务，应在具备有效请求身份的服务端请求中调用 runtimeServices.chatCompletion({messages,maxTokens,timeoutMs,signal}) 并读取结果 content，或使用 chatCompletionStream 保留流式处理。

已完成源码与资源存在性静态检查，116 项字面资源引用均存在。未运行仓库脚本、安装依赖、构建或浏览器测试。全文检索依赖浏览器 DecompressionStream 的 gzip 支持。
