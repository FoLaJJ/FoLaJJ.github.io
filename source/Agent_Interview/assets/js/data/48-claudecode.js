KB.register({
  id: "claudecode",
  idx: "48",
  title: "Claude Code 深度解析",
  desc: "终端原生 agentic coding 的工具集与 agent loop、CLAUDE.md 上下文分层、权限模型、subagents / hooks / MCP / headless 工作流",
  items: [
    {
      q: "面试官问「Claude Code 和 Copilot 这类补全工具到底差在哪？」一分钟怎么答？",
      tag: "base",
      a: [
        "定位差异：<b>Claude Code 是终端原生的 agentic coding 工具</b>——它不只是建议代码，而是<b>自己读文件、改文件、跑命令、跑测试</b>，直到任务完成；Copilot 类工具主要是<b>编辑器内的补全与改写</b>，动作由人驱动。",
        "形态差异：Claude Code 跑在<b>终端进程</b>里，不依赖 IDE，因此天然能进 <b>CI / 脚本 / 无人值守批处理</b>；同时也能反向挂进 VS Code、JetBrains 做侧边栏。",
        "控制面差异：它有一整套<b>治理设施</b>——CLAUDE.md 记忆分层、settings 权限规则、hooks 生命周期钩子、subagent 上下文隔离——这是「能不能进生产」的分水岭。",
        "一分钟答法给三个锚点：动作主体（人执行还是模型执行人审批）、运行场所（IDE 内还是终端进程可进 CI）、治理面（补全工具几乎没有，agentic 工具有权限、hooks、子代理）；收尾一句：补全提升打字速度，agentic 工具改变的是任务交付方式。"
      ],
      plus: "一句话收尾最好用：<b>补全工具解决「我写得更快」，agentic coding 工具解决「这件事不用我盯」</b>；后者真正的难点不是模型多聪明，而是权限、上下文与可观测性。",
      warn: "只说「Claude Code 更强/上下文更长」——没答到动作主体与治理面的变化。",
      follow: "追问：既然它能自己跑命令，你如何保证它不会误删东西？",
      why: "三者是递进关系：第一层<b>动作主体变了</b>（从人执行、模型建议，到模型执行、人审批）；第二层<b>运行场所变了</b>（终端进程意味着可脚本化、可编排、可并行）；第三层<b>治理成本变了</b>——一旦模型能改文件、跑命令，就必须有记忆分层（CLAUDE.md）、权限分级（allow/ask/deny）、硬约束（hooks）三件套，否则进不了企业生产。只讲第一层，等于把 Agent 工具当成更聪明的补全。",
      num: "三句话：<b>模型执行 / 终端可脚本化 / 治理三件套（CLAUDE.md + permissions + hooks）</b>。"
    },
    {
      q: "你要给团队讲清一轮对话内部发生了什么：用 agent loop 把它讲成状态机，有哪些状态和转移条件？",
      tag: "base",
      a: [
        "主体是一个循环：<b>组装上下文 → 调模型 → 解析出工具调用 → 执行工具 → 把结果回灌进消息列表 → 再调模型</b>，直到模型不再发工具调用而给出最终答复。",
        "四个必须内建的约束：<b>轮数上限</b>（--max-turns）、<b>预算上限</b>（--max-budget-usd）、<b>权限判定</b>（每一步都可能被拦截或要求确认）、<b>终止态区分</b>——明确区分「完成」与「放弃/被中断」。",
        "写成状态机更好讲：<b>idle → planning → calling → observing → finished / aborted</b>。每个工具调用都是一次 calling→observing 的迁移，用户中断（Esc）与 hook 拦截（exit 2）都会落到 aborted。",
        "讲的时候配三样：状态图（含 aborted 与 failed 两条终止边）、每步的输入输出字段（消息、工具调用、观察、token 计数）、一条真实 trace 走一遍；再点出两个工程延伸——工具幂等与检查点续跑。"
      ],
      plus: "加分点：指出<b>观察结果回灌是整个 loop 的基础</b>——工具返回必须是结构化的、可截断的，否则一次 grep 全仓库就能把窗口撑爆，loop 设计再好也没用。",
      warn: "把 loop 讲成「一直调 API 直到回答」——漏掉权限、预算、终止三个闸门。",
      follow: "追问：如果模型在第 30 轮开始重复同一个错误调用，你的 loop 怎么检测并打断？",
      why: "agent loop 的价值不在循环本身，而在<b>循环上的三个闸门</b>：<b>权限闸门</b>（这一步能不能做）、<b>预算闸门</b>（还能做几步、花多少钱）、<b>终止闸门</b>（什么时候承认失败）。三者缺一，agent 要么不敢动、要么跑到天荒地老、要么在预算里反复犯同一个错。Claude Code 把这三个闸门分别交给 permissions/hooks、--max-turns 与 --max-budget-usd、以及 Stop hook 与显式终态来处理。",
      num: "五步循环 + 三闸门：<b>权限 / 预算 / 终止</b>；CLI 对应 <b>--max-turns</b>、<b>--max-budget-usd</b>、<b>Stop hook</b>。"
    },
    {      q: "新人第一天要配好 Claude Code，你让他先做哪三件事，才能既不危险又不啰嗦？",
      tag: "base",
      a: [
        "第一件：<b>写 CLAUDE.md</b>——把别人猜不到的东西写进去：构建/测试/lint 命令、目录约定、不要碰的生成目录、提交规范。用 /init 生成初始版本再删减。",
        "第二件：<b>配权限白名单</b>——在 .claude/settings.json 里把 <code>Bash(npm test)</code>、<code>Bash(git status)</code>、<code>Read(*)</code> 这类高频只读命令放进 permissions.allow，消掉 80% 的确认弹窗。",
        "第三件：<b>配一个 PostToolUse hook</b>——matcher 用 <code>Edit|Write</code>，命令跑 formatter；这样「Claude 忘了格式化」这个高频抱怨一次性根治。",
        "权限模式是信任旋钮：默认逐次确认太烦、全放开太险，按动作可逆性分档（读放开、写确认、删除与推送禁止），而不是一刀切。"
      ],
      plus: "补一句组织纪律：<b>不相关任务之间用 /clear</b>，同一任务变长用 /compact；别指望一个会话从周一聊到周五。",
      warn: "上来就教 --dangerously-skip-permissions「省事」——把最危险的习惯传给新人。",
      follow: "追问：这三件里哪一件是你认为收益最高的？为什么？",
      why: "这三件事分别对应 agentic coding 的三个失败模式：<b>不知道怎么做</b>（缺记忆 → CLAUDE.md）、<b>做什么都卡一下</b>（缺信任 → allow 规则）、<b>做完了不合规</b>（缺硬约束 → hooks）。新人常见错误是先去调模型和调 prompt，那是第三优先级；配置的第一优先级是<b>把可被声明的事实与规则外置</b>，让模型不必猜、也不必被提醒。",
      num: "三件事：<b>CLAUDE.md 记忆 / permissions.allow 白名单 / PostToolUse 格式化 hook</b>；纪律是 <b>/clear 换任务、/compact 续任务</b>。"
    },
    {      q: "面试官问「CLAUDE.md 有几个层级，谁覆盖谁？」你答完之后，最好再补哪一句？",
      tag: "adv",
      a: [
        "四层从低到高：<b>managed（企业托管，如 /etc/claude-code/CLAUDE.md）</b> → <b>user（~/.claude/CLAUDE.md）</b> → <b>project（./CLAUDE.md 或 .claude/CLAUDE.md，提交进 git）</b> → <b>local（CLAUDE.local.md，gitignored）</b>。",
        "关键机制：它们不是「选一个」，而是<b>全部合并</b>；层级只是决定<b>加载顺序与优先级</b>——越靠后加载的越具体，模型越倾向遵循。项目记忆内部，<b>离当前工作目录越近的文件优先级越高</b>。",
        "补充点：<b>.claude/rules/ 下的所有 .md 都会被加载</b>，是拆分长指令的推荐位置，不用把根目录文件撑大。",
        "记忆文件本身分四层落地：企业级/用户级全局、项目根目录、子目录按需加载；monorepo 里把通用规范放根、包级约定放子目录，别用一份巨型文件覆盖所有包。长度上单文件控制在 200 行内，只写「模型猜不到」的约定（测试命令、目录禁区、命名特例），超了就拆成 @import 或 skills。",
        "它和 system prompt 是分工关系：system prompt 是产品方写死的规则，CLAUDE.md 是项目方注入的上下文，后者不覆盖前者，冲突时以上层规则为准。"
      ],
      plus: "值得补的那句：<b>CLAUDE.local.md 这种「本地文件」在 git worktree 场景下会丢失或不随分支走</b>，推荐改用 <b>@~/.claude/my-preferences.md</b> 导入个人偏好——import 能跨 worktree 存活。",
      warn: "说「user 覆盖 project」——实际是合并叠加，且 project 内越靠近 cwd 优先级越高。",
      follow: "追问：企业托管的 CLAUDE.md 和普通项目文件冲突时怎么处理？",
      why: "分层的目的不是覆盖而是<b>叠加</b>：企业定底线（合规、禁止外发）、项目定事实（命令、目录）、个人定偏好（风格、编辑器）。如果设计成「上层覆盖下层」，企业策略就会被个人文件一句话推翻，这在企业场景不可接受。所以正确理解是<b>合并 + 优先级</b>，而 managed 层之所以特殊，是因为它由 IT 部署、用户改不了。",
      num: "四层：<b>managed &gt; user &gt; project &gt; local（优先级从低到高排列，合并而非覆盖）</b>；个人偏好推荐 <b>@~/.claude/xxx.md 导入</b>。"
    },
    {
      q: "你和 Claude 反复纠正「测试要跑 pnpm vitest 而不是 npm test」，第三次了。怎么让它自己记住？",
      tag: "adv",
      a: [
        "用 <b>#</b> 快捷键或 <b>/memory</b> 命令把修正直接写进记忆：输入 <code># 测试用 pnpm vitest</code>，Claude 会写入合适的记忆文件，下次会话自动带上。",
        "除了你手写的 CLAUDE.md，Claude Code 还有 <b>auto memory</b>——它自己记录学到的模式（构建命令、调试结论、你的偏好），存在 <b>~/.claude/projects/&lt;project&gt;/memory/</b>，<b>MEMORY.md 的前 200 行在会话开始时加载</b>，主题文件按需加载。",
        "auto memory 默认开启，可用 <b>/memory</b> 切换，或用环境变量 <b>CLAUDE_CODE_DISABLE_AUTO_MEMORY=1</b> 关闭；同仓库的所有 worktree 共享同一份记忆目录。",
        "记忆也要治理：团队约定进 CLAUDE.md 走 review，个人偏好放 auto memory；定期清理过时条目，写清命令与原因而不是一次性结论；注意加载长度上限，最要紧的规则放最前面。"
      ],
      plus: "区分两类记忆很有用：<b>你写的 CLAUDE.md = 指令与规则</b>，<b>auto memory = 它学到的模式与偏好</b>。前者你可控可 review，后者省事但需要定期审视别积累错误结论。",
      warn: "以为 auto memory 记的一定对——它会把一次偶发失败当成通用规律记下来，久了反而误导。",
      follow: "追问：auto memory 记错了东西，你怎么排查和清理？",
      why: "考的是对工具机制的理解深度：能不能说出「手写 CLAUDE.md」与「auto memory」是两套记忆、各自装什么、存在哪、怎么关。能补上「记忆会记错会过期所以要治理」，说明你不是只会按 # 号。",
      num: "一句话：<b>写进 CLAUDE.md 的走 review，auto memory 记的是个人踩坑</b>；两套都别当垃圾场，定期清。"
    },
    {      q: "Claude Code 会在上下文快满时自动压缩。autocompact 的触发和行为你应该怎么向团队解释？",
      tag: "adv",
      a: [
        "机制：<b>autocompact 是水位线触发的自动摘要</b>——接近窗口上限时，Claude Code 自动把较早的对话与工具输出压成摘要，保留近期内容，让任务能继续跑而不中断。",
        "与手动 <b>/compact</b> 的关系：autocompact 是兜底（你不作为也会发生），/compact 是主动（你在合适时机做，能选摘要重点）；两者都会<b>重新从磁盘读回 CLAUDE.md</b>，所以记忆不会因压缩丢失。",
        "代价：摘要必然<b>损失细节</b>——被压掉的具体报错栈、某次失败尝试的教训、临时的文件名，都可能消失。",
        "压缩前先把关键决策、已改文件、失败教训写进文件或摘要再压；压缩后先验证关键约束还在。"
      ],
      plus: "关键补丁：<b>CLAUDE.md 在 /compact 之后会被重新读取</b>，所以硬约束放记忆里是安全的；真正危险的是只存在于对话中的临时约定。",
      warn: "以为压缩后 Claude 还记得「刚才说的那个临时约定」——只存在于对话里的东西最先被压掉。",
      follow: "追问：压缩之后发现它忘了关键约束，你有什么补救动作？",
      why: "autocompact 的设计权衡是<b>用信息损失换任务连续性</b>：不压缩任务直接中断，压缩则可能丢细节。它把「要不要压缩」自动化，是因为大部分用户不会主动管理上下文；但它<b>无法自动判断什么重要</b>，所以摘要质量取决于前期结构——如果你把关键决定都写在记忆或 todo 里，压缩就安全；如果全靠对话口口相传，压缩就是灾难。",
      num: "要点：<b>autocompact 兜底、/compact 主动</b>；<b>CLAUDE.md 压缩后重读不丢</b>；损失的是对话中的临时细节。"
    },
    {
      q: "你配了 Bash(npm test) 白名单，Claude 加个 -C /path 就失配又来问你。怎么配才稳？",
      tag: "adv",
      a: [
        "先认清匹配模型：<b>permissions 用的是 glob 通配，不是正则</b>。<code>*</code> 匹配任意内容，但 <b>Claude 常会自行插入参数或 flag</b>，导致精确串匹配失效。",
        "写法上用<b>前缀通配</b>收口：<code>Bash(npm test:*)</code>、<code>Bash(git log *)</code>、<code>Bash(ls *)</code>，比写死整条命令鲁棒；读类可以放宽到 <code>Read(*)</code>。",
        "但要清楚边界：<b>规则是声明式匹配，不可靠处要用 hook</b>——hook 能读到真实的 tool_input JSON 并做逻辑判断，是硬保证。",
        "放宽通配前要想清风险：<code>Bash(git *)</code> 也放行了 push --force，<code>Bash(npm test:*)</code> 后面接什么都会执行；高危命令要显式 deny 或用 hook 校验参数，并用带 -C、&amp;&amp; 串联、环境变量前缀的用例验证不会越权。"
      ],
      plus: "另外两类规则形态：<b>deny</b> 做硬否决（<code>Bash(rm -rf *)</code>、<code>Bash(sudo *)</code>、<code>Read(./.env)</code>），<b>ask</b> 做强制确认。<b>deny 优先级最高，压过任何层的 allow</b>。",
      warn: "写 <code>Bash(*)</code> 图省事——这类过宽规则要么被系统拦下，要么等于完全放弃控制。",
      follow: "追问：deny 规则和 hook 的 exit 2，两者在 bypassPermissions 下还生效吗？",
      why: "权限规则的匹配发生在<b>字符串层</b>，而命令的实际形态由模型生成，二者天然有 gap——模型会加 <code>-C</code>、加 <code>--</code>、换参数顺序。于是出现两难：<b>写太严 → 频繁失配、弹窗反弹</b>；<b>写太宽 → 等于放弃控制</b>。Claude Code 的解法是<b>双轨</b>：glob 规则负责「高频安全命令的顺滑体验」，hook 负责「必须成立的安全不变量」；同时系统会识别 <code>*</code>、<code>python:</code> 这类过宽的危险规则并不轻易放行。",
      num: "三态规则：<b>allow / ask / deny</b>；<b>glob 非正则</b>；<b>deny 压过所有层的 allow</b>；不可靠判定改用 <b>hook 读 tool_input</b>。"
    },
    {
      q: "公司 IT 要统一管控，开发者又有个人偏好。settings 的分层和优先级怎么设计？",
      tag: "adv",
      a: [
        "四个位置：<b>~/.claude/settings.json</b>（用户全局）、<b>.claude/settings.json</b>（项目共享，提交进 git）、<b>.claude/settings.local.json</b>（项目个人，gitignored）、<b>managed policy</b>（企业部署，如 /etc/claude-code/ 或系统级目录）。",
        "优先级：<b>managed &gt; local &gt; project &gt; user</b>。同键覆盖，<b>但 hooks 是合并而非替换</b>——各层钩子会一起跑，这点常被误解。",
        "分工建议：企业放合规与硬约束（managed），团队放共享 hook 与命令白名单（project 提交），个人放自己的 allow 与模型偏好（local / user）。",
        "配置文件本身也是攻击面：settings.json 可能被 hook 或工具改写，应纳入版本管理、变更走 diff 审阅，并用权限限制防止 Agent 自改；企业统一下发用 managed settings 锁定关键项。"
      ],
      plus: "实践细节：项目级 settings 里 hook 路径<b>用相对路径</b>（<code>.claude/hooks/guard.sh</code>），否则换台机器就失效；敏感的个人配置永远放 local 并确认已 gitignore。",
      warn: "以为项目 settings 会替换用户 settings 的 hooks——实际是合并，两层都跑。",
      follow: "追问：怎么在会话里audit当前生效的所有 hook 与规则？",
      why: "分层配置的本质是<b>把「谁能改什么」映射到文件系统权限</b>：企业层开发者改不动，项目层走 code review，个人层不进 git。这个设计让治理成本接近零——不需要额外平台，靠 git 与文件权限就完成了策略分发。唯一需要注意的是 hooks 合并语义：如果按「覆盖」理解，会出现「我明明改了配置怎么旧钩子还在跑」的困惑。",
      num: "记法：<b>越靠近组织越优先</b>（managed 最高、user 最低）；唯一例外是 hooks 只叠加不覆盖——排查「为什么我的 hook 也跑了」先想这条。"
    },
    {
      q: "你要给团队配一套 Claude Code 自动化：hooks 能挂在哪些事件上，各自的典型用途是什么？",
      tag: "adv",
      a: [
        "<b>PreToolUse</b>：工具执行<b>前</b>触发，可拦截（exit 2）或修改输入（updatedInput）；典型用途是拦危险命令、禁止改 migrations。",
        "<b>PostToolUse</b>：工具执行<b>后</b>触发，拿得到 tool_result；典型用途是 Edit/Write 后自动跑 prettier、eslint。",
        "<b>UserPromptSubmit</b>：用户发消息时触发，可通过 <b>additionalContext</b> 注入动态上下文（当前 sprint 信息、最新报错日志）；也可用于校验/拦截请求。",
        "还有几类事件同样有用：Stop / SubagentStop 在任务结束时做校验或通知，SessionStart 与 PreCompact 用于注入上下文、备份状态，PermissionRequest 可接管授权判断；hook 走 stdin 收 JSON、靠退出码和 stdout 约定结果，要设超时并保证幂等，别让格式化失败卡住主流程。"
      ],
      plus: "其余常用事件：<b>Stop</b>（Claude 结束回复时，用 decision:block 可强制它继续，适合做「测试不过不许收工」）、<b>SubagentStop</b>（子代理结束）、<b>SessionStart</b>（可配合 <b>CLAUDE_ENV_FILE</b> 持久化环境变量）、<b>PermissionRequest</b>（接管权限提示）、<b>PreCompact</b>。",
      warn: "所有需求都用 PreToolUse——格式化该放 PostToolUse，收尾校验该放 Stop。",
      follow: "追问：Stop hook 强制继续，会不会导致死循环？",
      why: "hook 的价值在于<b>把生命周期暴露成可编程的横切点</b>，且三个位置解决三类不同问题：<b>事前</b>解决「不该发生」（安全不变量），<b>事后</b>解决「忘了做」（格式化、校验、日志），<b>边界点</b>（提交、结束、会话开始）解决「上下文与流程注入」。理解这个三分法，就能把任何需求快速归类到正确的事件上，而不是一律塞进 PreToolUse。",
      num: "事件：<b>PreToolUse / PostToolUse / UserPromptSubmit / Stop / SubagentStop / SessionStart / PermissionRequest / PreCompact</b>；<b>PreToolUse 专属三态 decision：allow / deny / ask</b>。"
    },
    {      q: "你写了一个 PreToolUse hook 拦截危险命令，用 exit 1 表示「不允许」，结果命令照样执行了。为什么？",
      tag: "adv",
      a: [
        "因为<b>只有 exit 2 表示阻断</b>：<b>exit 0 = 放行（默认）</b>，<b>exit 2 = 阻断并把 stderr 作为错误信息回传给模型</b>，<b>exit 1 及其他非零码 = hook 自身出错，被静默忽略、动作照常执行</b>。",
        "这是刻意的设计：<b>出 bug 的 hook 不应该让整个工具瘫痪</b>。所以脚本崩溃、命令不存在、依赖缺失都退化为「不拦截」，而不是「全拦截」。",
        "要精细控制则退 0 并往 stdout 打 JSON：PreToolUse 用 <b>hookSpecificOutput.permissionDecision</b>（allow/deny/ask）+ reason；PostToolUse 与 Stop 用顶层 <b>decision: 「block」</b>。",
        "hook 执行模型还有几个坑：并行触发、重复事件去重、超时默认放行、以及 hook 自身的安全（别把用户输入拼进 shell）。"
      ],
      plus: "重要限制：<b>exit 2 时 JSON 会被忽略</b>，两种返回方式不要混用。另外 <b>hook 返回 allow 不能压过 deny 规则</b>——任何层（含 managed）的 deny 都优先。",
      warn: "用 exit 1 表达阻断，或者 exit 2 的同时还打印 JSON 指望被读取。",
      follow: "追问：多个 hook 同时匹配一个事件时，执行顺序和结果如何合并？",
      why: "退出码语义是<b>故障安全（fail-open）与故障封闭（fail-closed）的取舍</b>。安全直觉会说 hook 出错就该阻断，但那会让一个拼写错误直接冻结所有人的工作流，实际运维中不可接受。Claude Code 选择 <b>fail-open + 单一明确阻断码</b>：只有作者显式写 exit 2 才阻断，其余一切异常都不改变既有行为。代价是安全人员必须额外保证 hook 的健壮性，不能依赖「出错即安全」。",
      num: "退出码：<b>0 放行 / 2 阻断（stderr 回传）/ 1 及其他 = 忽略</b>；<b>exit 2 时忽略 JSON</b>；<b>默认超时 60 秒</b>；<b>多个匹配 hook 并行执行、相同命令自动去重</b>。"
    },
    {      q: "要保住「绝不删库、绝不 force push、绝不读 .env」，用 hook 写在哪一层、怎么判定？",
      tag: "adv",
      a: [
        "写在 <b>PreToolUse</b>，matcher 为 <b>Bash</b>（也可加 Edit|Write 做路径管控）。规则性强的部分优先用 <b>permissions.deny</b>；<b>需要逻辑判断的部分用 hook</b>，两者叠加。",
        "判定脚本从 stdin 读 JSON，取 <code>.tool_input.command</code>，用正则/子串匹配 <code>rm -rf</code>、<code>sudo</code>、<code>git push --force</code>、<code>curl</code> 外发等模式，命中则 <b>exit 2</b> 并把原因打到 stderr 回传给模型。",
        "敏感文件读取用 deny 更简洁：<code>Read(./.env)</code>、<code>Read(./.env.*)</code>、<code>Read(./secrets/**)</code>——既挡住读取，也避免密钥进入上下文和外发。",
        "同一套路可以套在任何「每次都要提醒」的规范上：改完自动跑 prettier（PostToolUse）、提交前跑 lint、禁止读 .env（PreToolUse 拦截），比在 CLAUDE.md 里写十遍可靠。"
      ],
      plus: "别忘了自保：<b>Claude 能用 Edit 改 settings.json 从而卸掉你的 hook</b>。用 <b>/hooks</b> 菜单 review 变更（直接改 hook 配置需在该菜单确认），或再加一条 hook 拦截对 CLAUDE.md 与 settings 文件的编辑。",
      warn: "只配 hook 就以为万无一失——Claude 可能 Edit 掉 settings.json，配置自身也需保护。",
      follow: "追问：模型看到被拦截后换了个等价命令绕过，你的 hook 怎么演进？",
      why: "拦截策略要分两条线：<b>数据外泄线</b>用 deny 从源头掐断（读不到就发不出去），因为 deny 是声明式、跨层最高优先级、且能避免敏感内容进入上下文；<b>破坏性动作线</b>用 hook，因为命令形态千变万化，需要逻辑判断。另外必须意识到<b>配置的完整性本身是攻击面</b>——agent 有写权限就可能在理论上修改自己的规则，所以对配置文件本身的保护要单独设计。",
      num: "要点：<b>PreToolUse + Bash matcher + exit 2</b>；敏感路径用 <b>deny Read(./.env) 等</b>；自保需 <b>/hooks review</b> 或拦截对配置文件的编辑。"
    },
    {
      q: "你想定义一个「代码审查员」角色，让 Claude 每次改完代码自动派它去挑刺。怎么实现？",
      tag: "adv",
      a: [
        "用 <b>subagent（子代理）</b>：在 <b>.claude/agents/</b>（项目级）或 <b>~/.claude/agents/</b>（全局）放一个 Markdown 文件，文件名即子代理名。",
        "文件头是 <b>YAML frontmatter</b>：<b>name</b>、<b>description</b>（决定何时被自动委派，最关键）、可选 <b>tools</b>（如 Read, Grep, Glob）与 <b>model</b>（sonnet/opus/haiku）；正文是它的系统提示词。",
        "主 agent 通过 <b>Task / Agent 工具</b> 派发，也可以靠 description 让 Claude 自动判断何时委派；也可用 <b>--agents</b> 以 JSON 内联定义。",
        "落地要抓三点：description 写清「什么时候用我」（如改完代码后主动调用），tools 最小化（审查者只给只读工具，防止它顺手改代码），模型按任务选（审查用强模型、格式检查用便宜模型）；自动委派不保证触发，可在 CLAUDE.md 或 hook 里显式要求。"
      ],
      plus: "审查类子代理建议<b>只给只读工具</b>（Read/Grep/Glob），并给它<b>对抗性目标</b>（找出能推翻这次改动的问题）。独立上下文让它不会像实现者那样为自己的方案辩护。",
      warn: "description 写得太泛（如「帮忙写代码」）——委派时机全靠它，写泛了要么从不触发要么总是触发。",
      follow: "追问：子代理能不能再派子代理？派出去两层后上下文和成本怎么控，什么时候该禁止嵌套？",
      why: "子代理在这里同时解决两个问题：<b>角色隔离</b>（审查者的系统提示与实现者不同，不会被实现者的思路带偏）和<b>上下文隔离</b>（审查时读的一堆文件不进主会话）。后者尤其关键——如果让主 agent 自己审，它读的证据会永久占据窗口；而子代理<b>只回传一份结论摘要</b>，主上下文保持干净。这就是「对抗性 review 用子代理」比「让它自己检查」有效的根本原因。",
      num: "位置 <b>.claude/agents/ 或 ~/.claude/agents/</b>；字段 <b>name / description / tools / model</b>；派发工具 <b>Task / Agent</b>；内置子代理 <b>Explore、Plan、general-purpose</b>。"
    },
    {
      q: "面试官问「为什么 subagent 的上下文隔离被认为是核心设计？」你怎么从第一性原理回答？",
      tag: "deep",
      a: [
        "直接收益：<b>子代理在自己的上下文窗口里工作，只把结论摘要回传主会话</b>。调研时读的 40 个文件、试错的日志，都不会污染主上下文。",
        "质量收益：<b>隔离带来独立性</b>。子代理没有主会话的既有成见，做对抗性审查时不会因为「这是我刚写的」而自我辩护——独立上下文能发现实现者合理化掉的问题。",
        "成本收益：主上下文越小越稳，<b>前缀小 → 每轮重发便宜、缓存命中率高、指令遵循度好</b>；把探索性工作外置是控制主上下文体积最有效的手段。",
        "并行不是免费的：子 Agent 各自要重新读上下文，协调与汇总都有开销，主 Agent 的注意力仍是最稀缺资源（实践中同时盯 3–5 个会话已是上限），所以「无限并行、效率线性提升」是误区。"
      ],
      plus: "反过来说代价：<b>子代理看不到主会话的细节，需要你把任务描述写清楚</b>；且它的消耗计入同一份用量限额，不是免费的并行算力。",
      warn: "以为子代理是「并行省钱」的手段——它省的是主上下文，不省 token 总量，计费仍归同一会话。",
      follow: "追问：什么任务不适合派给子代理？如果任务本身需要全局视野、或者要边做边决策，你会怎么划界？",
      why: "上下文污染是长任务失败的主因之一：<b>探索性工作产生的信息量远大于它的结论价值</b>——读 40 个文件可能只为了确认「连接串在 config/db.ts」。若全进主窗口，几次调研就把预算吃光，后面的实现反而在低质量上下文中进行。子代理把「信息采集」与「信息使用」解耦：<b>采集在隔离窗口里大量发生，使用只保留蒸馏后的结论</b>。这本质是一种上下文层面的 map-reduce。",
      num: "三点：<b>只回传摘要（不污染主窗口）/ 独立性带来审查质量 / 主前缀小 → 成本低遵循好</b>；注意<b>用量计入同一限额</b>。"
    },
    {
      q: "你接手一个陌生仓库，想让 Claude 摸清「哪里在建立数据库连接」，但不想让它读 40 个文件把上下文撑爆。怎么干？",
      tag: "adv",
      a: [
        "派 <b>Explore 子代理</b>：它是内置的<b>只读快速检索与分析</b>子代理，专门做这类代码库调研，返回结论而不是原始文件内容。",
        "明确要求它<b>只回传路径 + 结论 + 关键代码片段</b>，不要贴整文件；主会话拿到的就是一份 condensed 报告。",
        "如果这类调研反复出现，就在 <b>.claude/agents/</b> 定义一个专用子代理，<b>tools 限定为 Read, Grep, Glob</b>，把「只读不写」制度化。",
        "也可以先用 Grep、Glob 做关键词定位（如 createConnection、new Pool、DATABASE_URL）再只读命中文件，比让它逐个读省得多；子代理的结论要带证据（文件与行号），并把结论沉淀进架构文档，避免下次重复调研。"
      ],
      plus: "配套习惯：<b>用 @ 精准指定文件</b>比让它自己搜省得多；同时用 <b>permissions.deny</b> 屏蔽 <code>.env</code>、<code>node_modules</code>、日志目录，既省上下文又防敏感信息入对话。",
      warn: "任何「找一下代码里有没有 X」都派子代理——小问题用 Grep 更便宜更快。",
      follow: "追问：子代理返回的摘要不可信/太粗时，你怎么处理？",
      why: "这里的本质是<b>检索成本的外置</b>。代码库调研是典型的「高信息采集量、低结论密度」任务，直接在主会话做会产生两个恶果：窗口被撑满触发压缩、后续实现质量下降。子代理是标准解法，但还有更便宜的一层：<b>先用 @ 和 deny 缩小搜索空间</b>，能不派就不派。判断顺序应是 <b>@ 指定 → Grep/Glob 定向 → 子代理调研</b>，别一上来就派 agent。",
      num: "内置子代理 <b>Explore（只读检索）/ Plan（plan mode 下调研）/ general-purpose</b>；自定义子代理放 <b>.claude/agents/</b>；配合 <b>@ 精确指定</b> 与 <b>deny 屏蔽目录</b>。"
    },
    {
      q: "你想让 Claude Code 连公司内部的需求系统、数据库和监控。怎么接，接的时候要注意什么？",
      tag: "adv",
      a: [
        "用 <b>MCP（Model Context Protocol）</b>：通过 <code>claude mcp</code> 配置 MCP server，或用 <b>--mcp-config ./mcp.json</b> 加载；接入后 server 暴露的工具可被直接调用。",
        "作用域有三档：<b>local（仅当前项目）/ project（.mcp.json 提交进仓库，团队共享）/ user（全局）</b>；共享的走 project 并进 git review。",
        "命名与权限：MCP 工具名形如 <b>mcp__&lt;server&gt;__&lt;tool&gt;</b>，可在 permissions 里用 <code>mcp__memory__.*</code> 这类模式放行，也可在 hook matcher 中匹配。",
        "接入前算三笔账：上下文成本（每个 server 的工具定义都占 token，按需启用）、权限（数据库账号只读且最小权限，server 侧也要鉴权）、审计（内部系统查询留日志）；还要看 server 的维护状态与工具描述质量，描述含糊会导致误用。"
      ],
      plus: "CI/无人值守场景加 <b>--strict-mcp-config</b>：<b>只使用显式传入的 MCP server，不继承用户本机配置</b>——既保证环境一致，也减少启动时的上下文与扫描开销。",
      warn: "接一堆 MCP server 却不管权限——第三方工具同样能改文件、发请求，必须进 allow/deny 与 hook。",
      follow: "追问：MCP 工具太多导致上下文基线变大，怎么缓解？",
      why: "MCP 解决的是<b>核心工具集的扩展性问题</b>：内置工具刻意保持少量通用，专有能力靠开放协议接入。但引入 MCP 有两个隐性成本必须点明：<b>上下文成本</b>（每个 server 的工具定义都占窗口，接太多会显著抬高基线）与<b>权限成本</b>（第三方 server 等于给模型新的执行能力，其工具同样要纳入 allow/deny 与 hook 治理）。所以原则是<b>按需接入、显式声明、纳入权限模型</b>。",
      num: "配置 <b>claude mcp</b> 或 <b>--mcp-config</b>；作用域 <b>local / project / user</b>；工具名 <b>mcp__server__tool</b>；CI 用 <b>--strict-mcp-config</b>。"
    },
    {
      q: "同事用 .claude/commands，你用 .claude/skills。command 和 skill 怎么选？",
      tag: "adv",
      a: [
        "共同点：都能被 <code>/name</code> 触发，都是 Markdown 提示词文件，都能带参数。",
        "关键差异在<b>加载时机</b>：<b>slash command 通常需要你显式调用</b>；<b>skill 由 Claude 根据 description 自主判断何时调用</b>，也可以你手动调用。skill 的目录格式固定为 <b>skills/&lt;name&gt;/SKILL.md</b>，可附带脚本与参考资料。",
        "另一个差异：<b>skill 支持渐进加载</b>——先只有描述进上下文，命中后才加载正文，因此对上下文更友好；适合承载较长、较复杂的流程。",
        "人主动触发的快捷模板（/review、/fix-lint 这类）用 command；需要模型自己判断何时用、带脚本与渐进披露的能力用 skill。团队复用流程时 command 当入口、skill 装能力，两者不冲突。"
      ],
      plus: "选择口诀：<b>确定由人触发、短小直接 → slash command；希望模型自己判断何时用、流程复杂还带脚本 → skill；每次必须自动发生、无需触发 → hook</b>。",
      warn: "把 skill 目录写成 <code>skills/xxx.md</code> 单文件——只认目录格式，单文件不会被加载。",
      follow: "追问：skill 的 description 写得不好会有什么后果？",
      why: "三者的分野本质是<b>触发权归属</b>与<b>加载成本</b>的二维划分。触发权在人 → command；触发权在模型 → skill；无需触发 → hook。加载成本上，常驻的记忆最贵、command 次之、skill 最省（按需）。所以一个成熟的仓库里，<b>高频硬知识在 CLAUDE.md、交互流程在 command、专家能力在 skill、不变量在 hook</b>，四类资产各司其职，不能互相替代。",
      num: "一句话：<b>command 是人喊它才动，skill 是它自己判断该动</b>；前者当入口，后者装能力。"
    },
    {
      q: "你要做一个跨十个文件的大重构，直接让 Claude 改你心里没底。plan mode 怎么用才对？",
      tag: "adv",
      a: [
        "进 <b>plan mode</b>（<b>Shift+Tab</b> 循环切换）：此模式下 <b>Claude 只读，不能写入或执行命令</b>，只做调研与方案讨论。",
        "用法：先让它读代码、派 <b>Plan 子代理</b> 做只读调研，产出一份含<b>涉及文件、改动步骤、风险与验证方式</b>的计划；你确认后再退出 plan mode 执行。",
        "把「如何验证」写进计划：<b>哪个测试、哪个构建命令、什么退出码算通过</b>。没有验证信号的计划等于没计划。",
        "计划本身也要验收：写明不动的范围、依赖顺序、每步可编译可回滚的检查点；大重构先做一个文件的探针改动验证方案，再拆成可独立验证的小 PR；并行与串行怎么排也要提前定，否则执行阶段会互相踩。"
      ],
      plus: "关键认知：<b>plan mode 的价值不是「生成一份文档」，而是把「探索」与「执行」分成两个受控阶段</b>——探索阶段零风险（改不了东西），执行阶段零歧义（方案已定）。",
      warn: "把 plan mode 当「让它先随便看看」，没把验证方式写进计划——执行完仍然无法判断成败。",
      follow: "追问：plan mode 下 Claude 想跑命令验证假设，你会放行吗？",
      why: "plan mode 是对 <b>不可逆动作的前置闸门</b>。agentic 工具的风险集中在写与执行，而调研是免费且可逆的；把它们分离后，人类的注意力可以集中在唯一的决策点上——<b>批准方案</b>。这也顺带解决了上下文问题：方案一旦确定，执行阶段不需要再保留全部探索过程，可以 /clear 后带着计划轻装开工。",
      num: "入口 <b>Shift+Tab 切到 plan mode</b>；配套 <b>Plan 子代理</b>（只读调研）；计划必含<b>验证信号（测试/构建退出码）</b>。"
    },
    {
      q: "Claude 在做一个 15 步的重构，做到第 9 步开始偏离目标、重复劳动。TodoWrite 在这里起什么作用？",
      tag: "adv",
      a: [
        "<b>TodoWrite</b> 让模型把任务拆成<b>显式的、可勾选的列表</b>并持续更新状态，把「我打算干什么」从隐式意图变成上下文里的可见结构。",
        "三个作用：<b>抗漂移</b>（每步都能对照列表检查是否偏离）、<b>抗压缩</b>（任务状态是结构化要点，比散落在对话里更可能在摘要中存活）、<b>可观测</b>（人能实时看到进度与卡点）。",
        "实践上：<b>任务超过 3–5 步就应该显式拆列表</b>；一步做错时先看列表是否本身就错了，而不是让模型在错误计划上继续。",
        "写法有讲究：每一项要原子可验证（改哪个文件、跑哪条测试），避免「重构模块」这种勾不掉的大项；同一时间只留一个 in_progress；长任务把列表同步到 progress.md 防压缩丢失；发现偏离先停下来改列表，别在错计划上硬推。"
      ],
      plus: "进阶用法：<b>列表项要写验收标准而不只是动作</b>（如「抽出 parser 模块，且 tests/parser 全绿」）。验收标准进了上下文，模型就有了自我检查的锚点。",
      warn: "把 todo 列表当成给人类看的进度条——它首先是给模型用的目标锚点。",
      follow: "追问：todo 列表本身定错了，模型会自己纠正吗？",
      why: "TodoWrite 本质是<b>给模型一块抗衰减的显式工作记忆</b>。长任务的失败模式不是「模型不会做」，而是<b>目标在上下文中逐渐稀释</b>——早期目标被后来的工具输出挤到注意力边缘。把目标外置成结构化列表并反复重写进上下文，等于每隔几步就重新注入一次任务定义。这也解释了为什么它和 /compact 是互补的：<b>列表是压缩后最应该保留的东西</b>。",
      num: "三作用：<b>抗漂移 / 抗压缩 / 可观测</b>；门槛 <b>任务超过 3–5 步就该拆</b>；写法 <b>动作 + 验收标准</b>。"
    },
    {
      q: "要在 GitHub Actions 里让 Claude 响应 issue 评论自动改代码提 PR。最小工作流怎么配？",
      tag: "adv",
      a: [
        "用官方 action <b>anthropics/claude-code-action</b>，在 <code>.github/workflows/claude.yml</code> 里配置；最快的方式是在 Claude Code 里跑 <b>/install-github-app</b>，它会自动装 GitHub App、加 secret 并开一个带工作流的 PR。",
        "触发条件：<b>issue_comment 或 pull_request_review_comment 且评论体包含 @claude</b>；job 需要 <b>contents: write、pull-requests: write、issues: write、id-token: write</b> 等权限。",
        "密钥：<b>ANTHROPIC_API_KEY 存为 repository secret</b>，绝不硬编码；checkout 用 <code>fetch-depth: 1</code> 减少无关历史。",
        "安全治理比 prompt 重要：只允许协作者或白名单用户触发，防外部评论注入指令；token 用最小权限、fork 的 PR 拿不到 secret；加并发限制、超时与成本上限，目标分支开保护要求 review，action 内也要工具白名单。"
      ],
      plus: "生产化要点：<b>给 workflow 加并发取消与超时</b>、<b>限制可触发的人（避免任意外部评论触发）</b>、<b>明确 --allowedTools 与 --max-turns</b>，并且<b>CI 里绝不使用 bypassPermissions</b>。",
      warn: "对任意外部评论都触发且不限工具——等于给互联网上一个带仓库写权限的 agent 入口。",
      follow: "追问：外部用户在 issue 里 @claude 会触发吗？怎么防？",
      why: "把 agent 接进 CI 的本质是<b>把「人点确认」换成「工作流声明边界」</b>，所以生产化的重点不在 prompt 而在治理：<b>谁能触发</b>（权限收敛到可写成员，否则外部评论就是注入入口）、<b>能做什么</b>（allowedTools）、<b>能跑多久花多少</b>（timeout、max-turns、max-budget-usd）、<b>能否追溯</b>（PR diff、日志）。少任何一项，agent 在 CI 里都是不可控的。",
      num: "一句话：<b>GitHub 上跑 Claude 的最小闭环</b>是 action 加 @claude 触发，密钥进 secret，工具与轮次都设上限。"
    },
    {      q: "Claude Code 里 Sonnet / Opus / Haiku 怎么分工？一次会话里该怎么切换？",
      tag: "adv",
      a: [
        "大致分工：<b>Opus 适合复杂推理与架构决策</b>（方案设计、疑难 bug），<b>Sonnet 是日常编码的默认主力</b>（速度与质量平衡），<b>Haiku 适合高频轻量任务</b>（格式化、批量小改、子代理检索）。",
        "切换方式：启动时 <b>--model</b>（可用别名 sonnet/opus/haiku 或完整模型名），会话内用 <b>/model</b>；子代理可在 frontmatter 里单独指定 <b>model</b>。",
        "混合用法：<b>主会话用 Sonnet，把检索类子代理指定为 Haiku 省钱</b>，遇到卡点再临时切 Opus，或给关键子代理单独指定 Opus。",
        "thinking 机制同理：难题与调试开 extended thinking，机械改动关掉省 token。"
      ],
      plus: "配套参数：<b>--fallback-model</b> 在默认模型过载时降级；成本敏感场景用 <b>--max-budget-usd</b> 设单次上限；思考深度可用 <b>think / think hard / ultrathink</b> 这类提示词档位调节。",
      warn: "全程 Opus 求稳——成本与延迟大幅上升，编码质量增益有限；或全程 Haiku 求快——复杂推理掉档。",
      follow: "追问：子代理指定 haiku 但任务需要推理，会出现什么问题？",
      why: "模型路由的性价比关键在<b>把贵的算力放在决策点而不是执行点</b>。一次任务中真正需要强推理的通常只有「理解需求、设计方案、诊断疑难」几处，其余大量工作是检索、改写、跑命令——这些用更便宜的模型差别不大，但总量占比高。所以成熟用法是<b>主 agent 用中档、子代理按需降档、关键决策临时升档</b>，而不是全程最强模型。",
      num: "分工：<b>Opus 架构/疑难、Sonnet 日常主力、Haiku 高频轻量</b>；切换 <b>--model / /model / 子代理 model 字段</b>；配套 <b>--fallback-model、--max-budget-usd、ultrathink</b>。"
    },
    {
      q: "你要跑一个预计 200 轮的超长重构任务。怎么设计上下文策略，让它跑到第 200 轮还不崩？",
      tag: "deep",
      a: [
        "第一原则：<b>主上下文只装「当前这一步需要的」</b>。把任务拆成有明确验收标准的阶段，每阶段结束就 <b>/clear</b> 或 <b>/compact</b>，用交接文档而非对话历史传递状态。",
        "第二原则：<b>状态外置到磁盘</b>——计划、已完成的改动、待办、约定写进 CLAUDE.md / rules / 一个 progress.md；它们是持久的，而对话是会被压缩的。",
        "第三原则：<b>探索全部外置给子代理</b>。检索、调研、试错都在隔离窗口里做，主会话只接收结论摘要。",
        "还要有门禁与失败记忆：每阶段跑测试或构建，不过不进下一阶段；把试过但失败的方案记下来防重复劳动；设总预算与超时；跨会话时以 git 提交与交接文档为真实状态源，对话只是缓存，随时可以从仓库重建。"
      ],
      plus: "第四原则：<b>每阶段都要有可机器验证的门禁</b>（测试/构建退出码），并用 <b>Stop hook</b> 强制执行。长任务最大的风险不是慢，而是<b>从某个阶段起就在错误方向上高质量地前进</b>。",
      warn: "指望「上下文够长就能一路跑完」——200K 也好 1M 也好，注意力衰减与噪声累积与容量无关。",
      follow: "追问：阶段之间的交接文档应该包含哪些字段？",
      why: "长任务失败的根因是<b>上下文质量的单调下降</b>：随着工具输出累积，早期目标被稀释、失败尝试占据窗口、模型开始在噪声中决策。单点技巧（压缩、子代理）都只是缓解，真正的解法是<b>把长任务改造成一串短任务的串联</b>——每个短任务有独立干净的上下文、明确的输入输出、机器可判定的门禁，状态通过磁盘文件而非对话历史传递。这与软件工程里「无状态服务 + 持久化状态」的思路同构。",
      num: "四原则：<b>拆分阶段 + 每阶段 /clear 或 /compact / 状态外置到磁盘 / 探索交给子代理 / 每阶段机器门禁（Stop hook）</b>。"
    },
    {
      q: "为何核心执行工具只有 Bash，不给 npm/git/docker 各做专用工具？讲讲这个取舍的收益与代价？",
      tag: "deep",
      a: [
        "收益侧：<b>能力上限不被工具集封死</b>。一个通用 shell 入口意味着任何命令行能力（包括尚未出现的）都能被使用；若做成专用工具集，每支持一个新生态就要改一次产品。",
        "成本侧：<b>安全与治理成本全部转移到了 Bash 上</b>——需要命令静态分析（危险内置命令、equals expansion、零宽字符、null-byte 注入等绕过）、权限规则、hook 拦截、沙箱隔离四层防线。",
        "折中产物：保留 <b>Read/Edit/Write</b> 专用文件工具，因为<b>文件读写是最频繁且最需要精确性</b>的操作（Edit 的 old_string 唯一匹配就是为此）；其余交给通用 Bash。",
        "代价还体现在使用体验上：模型要自己拼命令、依赖环境里装了什么，报错更嘈杂、输出要截断，跨平台（PowerShell 与 bash 差异）也难处理；所以产品上要靠沙箱、白名单与「不在名单就问」，高频操作仍给专用工具来保成功率。"
      ],
      plus: "这个取舍也解释了生态策略：<b>专有能力不进内核，走 MCP 与 skill 扩展</b>——内核保持小，扩展交给协议。",
      warn: "只看到「Bash 很方便」——没看到它把整个安全负担集中到了一处，需要四层防线。",
      follow: "追问：如果让你设计一个更安全的替代方案，你怎么在能力与治理之间取平衡？",
      why: "这是<b>通用原语 vs 专用抽象</b>的经典权衡。通用原语的问题是「什么都能做，所以什么都得防」；专用抽象的问题是「安全可控，但能力被封死」。Claude Code 选通用原语，是因为 coding 场景的<b>能力边界扩张速度远快于产品迭代速度</b>——等着官方支持新工具是死路。而它为此付出的治理成本，恰恰构成了这个产品的护城河：<b>命令静态分析与权限模型的复杂度，比工具实现本身高得多</b>。",
      num: "取舍：<b>Bash 通用（能力开放，治理成本高）/ Read-Edit-Write 专用（精度与频率）</b>；防线四层 <b>静态分析 → 权限 → hook → 沙箱</b>；扩展走 <b>MCP / skill</b>。"
    },
    {
      q: "Edit 工具要求 old_string 必须唯一且精确匹配，这个看似别扭的约束背后是什么设计考量？",
      tag: "deep",
      a: [
        "<b>逼迫先读后改</b>：模型必须 Read 到文件内容才能构造出精确的 old_string，从机制上杜绝「凭记忆改文件」导致的内容错乱。",
        "<b>让 diff 可控</b>：精确匹配意味着改动范围是确定的一小段，<b>审查成本低</b>；若允许模糊匹配或行号定位，模型很容易改到意外位置。",
        "<b>失败反馈可学习</b>：匹配失败会返回明确错误，模型可以据此重新 Read 再改——把错误变成 loop 里可恢复的一步，而不是静默写坏文件。",
        "它的代价也要认：重复代码块多时唯一匹配容易失败，模型得扩大 Read 范围或分多次小改；大范围重写更适合 Write 或拆成多步 Edit；好处是天然产生最小 diff，便于人工审查与回滚。"
      ],
      plus: "实践推论：<b>大段重写时用 Write 而不是多次 Edit</b>；<b>多处相同内容需要替换时，old_string 要带上足够的上下文使其唯一</b>，否则工具会报不唯一而拒绝。",
      warn: "抱怨「Edit 老失败」就去放宽匹配——失败正是保护，放宽后错误会静默进入代码。",
      follow: "追问：多处相同代码片段要一起替换，怎么处理？",
      why: "这个约束是<b>用工具的接口设计来约束模型的失败模式</b>的范例。模型在长上下文里对文件内容的记忆并不可靠，若工具允许「大概这样改」，错误会以概率形式出现且难以发现；而强制精确匹配把错误<b>提前到调用前暴露</b>，且暴露方式是确定性的报错而非静默的错误结果。设计原则是：<b>宁可让调用失败并给出可恢复的错误，也不要让调用成功但结果不可控</b>。",
      num: "约束：<b>old_string 唯一且精确匹配</b>；配套 <b>MultiEdit 批量编辑</b>、<b>大段重写用 Write</b>；失败是<b>确定性报错且可恢复</b>。"
    },
    {
      q: "请完整描述一次 Bash 工具调用从被模型发出到真正执行，中间要经过哪些判定环节？",
      tag: "deep",
      a: [
        "<b>第一环：hook（PreToolUse）</b>。先跑匹配的钩子，可 <b>exit 2 拦截</b>或通过 <b>updatedInput 修改入参</b>；这一步在权限之前，且 hook 的 deny 是模型无法绕过的。",
        "<b>第二环：命令静态分析</b>。对命令做白名单与安全检查，覆盖危险内置命令、<b>zsh equals expansion</b>、<b>零宽字符</b>、<b>IFS / null-byte 注入</b> 等绕过手法。",
        "<b>第三环：权限判定</b>。按 <b>deny &gt; ask &gt; allow</b> 的顺序匹配规则（跨层合并，managed 层最高），未命中任何规则时落到<b>当前 permission mode 的基线行为</b>；最后进入沙箱执行。",
        "执行之后还有几环：沙箱里的文件与网络限制、超时与大输出截断（完整日志落盘只回摘要）、退出码与错误信息回传、以及审计日志；另外 permission mode（plan、acceptEdits、bypassPermissions）会改变 ask 的触发频率，这也是链路的一部分。"
      ],
      plus: "四层：命令静态分析 / permissions / hook（exit 2 阻断）/ 沙箱（macOS Seatbelt、Linux bubblewrap）。顺序要记牢：hook → 静态分析 → 权限规则 → 模式基线 → 沙箱；另外 hook 返回 allow 也压不过任何一层的 deny 规则，这是硬保证。底层是沙箱执行：Claude Code 在命令执行层做隔离，macOS 用 Seatbelt（sandbox_exec）、Linux 用 bubblewrap 之类的机制，把文件系统写入范围与网络访问限制在受控边界内。",
      warn: "以为权限规则是最先执行的——PreToolUse hook 在权限判定之前，且能改输入。",
      follow: "追问：bypassPermissions 会跳过这条链路的哪几环？",
      why: "把链路按「<b>越靠前越确定、越靠后越通用</b>」排列是刻意的设计：<b>hook 最确定</b>（可以写任意逻辑），所以最先执行、也最先能否决；<b>静态分析</b>覆盖已知攻击面，成本低；<b>权限规则</b>是声明式的用户体验层；<b>模式</b>只是未命中规则时的默认；<b>沙箱</b>不依赖枚举，兜底所有漏网的情形。理解这个层次，就能回答「某个拦截该配在哪一层」这类实际问题。",
      num: "链路：<b>PreToolUse hook → 命令静态分析 → deny/ask/allow 规则 → permission mode 基线 → 沙箱</b>；优先级 <b>deny &gt; ask &gt; allow</b>。"
    },
    {      q: "CI 里 headless 批量修 lint，重跑会重复改动还常超时。幂等与超时怎么工程化？",
      tag: "deep",
      a: [
        "<b>幂等</b>：任务输入要<b>确定性</b>——把待修文件列表、规则版本、基准 commit 写进 prompt 或文件；每次从<b>干净的工作副本</b>开始（新建 worktree 或容器），避免叠加历史改动。",
        "<b>去重</b>：以<b>内容哈希或 commit</b> 为键记录已处理项，重跑时先过滤；让输出落到<b>独立分支或 patch 文件</b>，再决定是否应用，而不是直接写回主干。",
        "<b>超时</b>：用 <b>--max-turns</b> 限轮数、<b>--max-budget-usd</b> 限成本、外层再加 <b>timeout 命令与 workflow 级 timeout</b>；把长任务拆成小批次，单批失败可重跑而不影响全局。",
        "调用形态上，CI 用 claude -p（headless）加 --output-format json，权限用 allowedTools 白名单与 permission-mode 控制，别去驱动交互式 REPL；要复用的「跑测试→修 lint→写 PR 描述」流程，做成 command 或脚本加 settings 的组合，而不是口口相传的提示词。"
      ],
      plus: "可观测性：<b>--output-format json</b> 拿 <b>type:result</b>、<b>total_cost_usd</b>、<b>num_turns</b> 做统计与门禁；<b>stream-json</b> 用于长任务实时监控；失败要保留 transcript 便于复盘。",
      warn: "让 agent 直接写回主干且没有轮数与预算上限——失败时既难回滚又可能烧掉大量预算。",
      follow: "追问：批次里 10% 的任务反复失败，你怎么处理？",
      why: "headless agent 的工程难点在于<b>它既不是纯函数（有随机性与外部依赖），又要放进要求确定性的流水线</b>。解法是把不确定性<b>隔离在边界内</b>：输入确定（固定基准与文件列表）、环境确定（干净 worktree/容器）、副作用隔离（输出 patch 不直接合入）、预算确定（turns/budget/timeout 三层上限）。做到这四点，agent 在 CI 里就退化成一个「可能失败但可安全重跑」的普通任务。",
      num: "四确定：<b>输入确定 / 环境干净（worktree 或容器）/ 副作用隔离（patch 或分支）/ 预算三层上限（--max-turns、--max-budget-usd、外层 timeout）</b>；输出字段 <b>type:result、total_cost_usd、num_turns</b>。"
    },
    {
      q: "两个实例同时改同一个迁移和配置文件，冲突了。除了 worktree，架构上怎么避免？",
      tag: "deep",
      a: [
        "<b>任务切分按所有权而非按动作</b>：让每个实例拥有<b>互不重叠的文件集合或模块</b>（A 只改 packages/a、B 只改 packages/b），共享的迁移与配置由人或单独一个实例串行处理。",
        "<b>共享资源显式串行化</b>：数据库迁移、锁文件、CHANGELOG、版本号这类天然共享的资源，<b>不做并行</b>，或用文件锁/队列保证同一时刻只有一个写入者。",
        "<b>运行时隔离</b>：并行的实例错开 <b>端口、临时目录、数据库 schema / 实例名</b>，避免除了文件之外的第二类冲突。",
        "流程上再补三道：提交粒度小、频繁 rebase 让冲突早暴露；共享文件用 CODEOWNERS 指定单一 owner；迁移文件带时间戳前缀避免同名，CI 加 merge queue 或文件锁，并约定「先合并者胜」与冲突处理责任。"
      ],
      plus: "收尾策略：<b>并行阶段只产出互不重叠的 patch，合并阶段串行 apply 并跑一次全量验证</b>。把「并行写」改造成「并行算 + 串行合」，冲突面就从整个文件系统缩小到合并点一处。",
      warn: "只做 worktree 隔离就认为并行安全——数据库、端口、锁文件、版本号同样会冲突。",
      follow: "追问：合并阶段发现两个 patch 语义冲突（都改了同一个函数签名）怎么办？",
      why: "并行的正确性取决于<b>是否存在共享可变状态</b>，而 git worktree 只解决了代码文件这一类。真正的架构原则是<b>按所有权划分任务边界</b>——每个并行单元对自己拥有的资源独占写，共享资源要么串行、要么由专门角色负责。这与并发编程里「共享内存 vs 消息传递」的取舍同构：<b>与其让多个写者竞争锁，不如让它们各自产出、最后串行合并</b>，可推理性高得多。",
      num: "三招：<b>按所有权切分（互不重叠文件集）/ 共享资源串行化（迁移、锁文件、版本号）/ 运行时错开端口与库；合并用「并行算 + 串行合」</b>。"
    },
    {
      q: "上下文从 200K 涨到 1M，是不是上下文管理就不重要了？请从注意力与成本两个角度反驳或支持？",
      tag: "deep",
      a: [
        "<b>注意力角度：容量不是瓶颈，注意力才是</b>。窗口越大，早期指令被稀释得越明显；「CLAUDE.md 写了但模型没照做」在长上下文里更常见，而不是更少见。",
        "<b>成本角度：每轮都要重发整个前缀</b>。窗口放大 5 倍不等于成本放大 5 倍（可以不用满），但<b>基线越大每轮越贵越慢</b>；把基线控制小仍是直接省钱。",
        "<b>延迟角度</b>：首 token 延迟与前缀长度强相关，超长上下文对交互式体验是实打实的负担。",
        "预算要分三层算：注意力（中间遗忘、长距依赖衰减）、成本（输入 token 线性涨价、缓存命中率下降）、延迟（首 token 与总时长）；即便窗口到 1M，塞进无关内容也会稀释信号，所以检索、摘要、子 Agent 隔离仍是必需品。"
      ],
      plus: "合理的结论：<b>1M 上下文降低了「被硬性中断」的频率（少触发压缩），但没有降低「管理上下文」的价值</b>——只是把目标从「别撑爆」改成「别稀释、别浪费」。",
      warn: "认为 1M 上下文「以后不用管上下文了」——压缩频率会降，但稀释与成本问题依旧。",
      follow: "追问：长上下文下怎么提高关键指令的遵循率？",
      why: "长上下文解决的是<b>硬约束</b>（装不下），不解决<b>软约束</b>（注意力衰减）与<b>经济约束</b>（成本与延迟）。实测中长上下文的典型失效模式是「中间信息被忽略」（lost-in-the-middle），这与容量无关，而是注意力分配问题。因此正确的态度是：<b>把长窗口当作保险而非策略</b>——策略仍是「小而相关的上下文」，长窗口只用来兜住意外的峰值。",
      num: "三笔账：<b>注意力衰减（lost-in-the-middle）/ 每轮重发前缀的成本 / 首 token 延迟</b>；结论是<b>长窗口是保险不是策略</b>。"
    },
    {      q: "原生 Task 工具派出的子代理不能再派子代理（递归被阻断）。如果你确实需要多层委派，有哪些方案？",
      tag: "deep",
      a: [
        "原因：运行时<b>在子代理的工具列表里过滤掉了 Agent/Task 工具</b>，防止递归失控与成本爆炸。这是刻意的设计约束，不是 bug。",
        "方案一（推荐）：<b>改成分层编排但由主 agent 驱动</b>——主 agent 串行/并行派多个子代理，自己负责汇总，把多层树压平成两层。",
        "方案二：<b>用 headless 模式代替内层</b>——子代理通过 <code>claude -p</code> 起一个独立进程（可再派自己的子代理、可指定 model/allowedTools/timeout/maxBudgetUsd），以 <b>--output-format stream-json</b> 取回结果；代价是失去会话内集成、需要自己管进程与取消。",
        "方案三：<b>用 --agents 内联定义或后台 agent / agent teams</b> 做会话级的并行协作。"
      ],
      plus: "选型原则：<b>默认压平成两层；确需递归隔离才用 headless 子进程</b>，并务必设 <b>--max-turns</b> 与 <b>--max-budget-usd</b>，否则递归 + 无预算上限是灾难。",
      warn: "用 headless 递归却不设预算与轮数上限——成本可能指数级失控。",
      follow: "追问：headless 子进程方案下，怎么取消一个失控的子任务？",
      why: "禁止递归是<b>对成本与可控性的保护</b>：树形委派的成本是深度的指数函数，且失败时极难定位。压平两层在绝大多数场景已够用——真正的收益来自「上下文隔离」而非「层级深度」。若确实要突破，headless 子进程是官方支持的等价路径（它本质就是把 Claude Code 当成可编排的进程），但你要自己接管进程生命周期、超时、取消与成本，这正是「原生 vs 手工」的取舍。",
      num: "约束：<b>子代理工具列表过滤掉 Agent/Task</b>；方案 <b>压平两层 / claude -p 子进程 / --agents 内联或后台 agent</b>；必须设 <b>--max-turns 与 --max-budget-usd</b>。"
    },
    {
      q: "有人说「Claude Code 的护城河是模型强」。从 harness 工程角度，你认为真正的难点在哪？",
      tag: "deep",
      a: [
        "<b>难点一：工具输出的信息密度控制</b>。一次 grep 或一次测试输出可能几万 token，怎么截断、怎么结构化、怎么保住关键证据，决定了上下文能撑多久。",
        "<b>难点二：权限与安全的完整链路</b>。命令静态分析要覆盖不断更新的绕过手法（equals expansion、零宽字符、null-byte），还要 hook、规则、沙箱多层叠加。",
        "<b>难点三：上下文生命周期管理</b>。记忆分层、条件加载、autocompact、子代理隔离、交接状态，是一整套工程而非单个功能。",
        "还有一块难在评测闭环：harness 的每个改动都要能用真实任务集（golden tasks、轨迹回放、A/B）验证是否真的变好，否则容易越改越差；以及可恢复性——中断、超时、上下文耗尽后能否从磁盘状态接着跑。"
      ],
      plus: "难点四常被忽略：<b>可观测与可回滚</b>——transcript（JSONL 全量会话）、diff 呈现、Esc Esc 回滚、checkpoint。没有这些，agent 出错时无法复盘，企业不敢用。",
      warn: "把 agent 产品的竞争力全归于模型——模型可换，harness 的细节才是复用的壁垒。",
      follow: "追问：如果要自研一个 coding agent，你会优先投入哪一块？",
      why: "模型能力是<b>可替换的商品</b>（可换模型、可接第三方），而 harness 是<b>难以复制的系统工程</b>：它由大量与真实使用摩擦相关的细节构成——哪些命令危险、什么输出要截断、压缩时保留什么、弹窗什么时候该出现。这些知识只能通过长期真实使用积累，且直接决定「这个 agent 能不能进生产」。所以更准确的说法是：<b>模型决定上限，harness 决定可用性下限</b>。",
      num: "四难点：<b>工具输出信息密度 / 权限安全链路 / 上下文生命周期 / 可观测与回滚（transcript、diff、Esc Esc checkpoint）</b>。"
    },
    {
      q: "你要把未审查的第三方仓库交给 Claude Code 分析，担心提示注入。除了技术手段，组织流程上怎么设计？",
      tag: "deep",
      a: [
        "<b>环境隔离</b>：在<b>一次性容器或临时 git worktree</b> 里跑，不给真实凭据、不给生产网络出口；用完即弃。",
        "<b>权限最小化</b>：<b>默认不用 bypassPermissions</b>；用 <b>--allowedTools</b> 只给完成任务必需的工具（常常只需 Read/Grep/Glob）；敏感路径进 <b>deny</b>。",
        "<b>输出不信任</b>：把 agent 的产出当<b>不可信输入</b>——改动必须看 diff、建议必须验证；不让它在同一轮里既读外部内容又执行写入。",
        "技术侧的风险面包括 README/issue/注释里的指令、依赖的 postinstall 脚本、工具输出回灌进上下文；组织侧配套是只用隔离容器或临时账号跑、禁止挂载生产凭据、产出只当建议由人审后合入。"
      ],
      plus: "技术补强：<b>PreToolUse hook 拦截外发类命令</b>（curl、nc、wget、git push、scp），这是把「数据外泄」这条最严重的路径直接切断；再配合沙箱兜底。",
      warn: "在主机上以 bypassPermissions 跑不可信仓库——注入一旦成功就是完整的本机权限。",
      follow: "追问：怎么在流程上保证「读外部内容」和「执行写入」不在同一轮发生？",
      why: "提示注入无法根治，所以组织设计要遵循<b>零信任</b>：假设 agent 已经被注入，问「最坏会发生什么」。三条防线对应三个最坏结果——<b>环境隔离</b>限制破坏半径（拿不到凭据、出不去网）、<b>权限最小化</b>限制可行动作（改不了、发不出）、<b>输出不信任</b>保证最终有人工闸门。技术上再加 hook 切断外发与沙箱兜底。这五层叠加，才是「敢把不可信内容传给 agent」的前提。",
      num: "一句话：<b>默认不用 bypassPermissions</b>；隔离在前、工具白名单其次、人工看 diff 兜底。"
    },
    {
      q: "你们想以 Claude Code 为底座做一个内部研发助手产品。有哪些集成方式，各有什么取舍？",
      tag: "deep",
      a: [
        "<b>方式一：Claude Agent SDK / headless CLI</b>。用 <code>claude -p</code> 或 SDK 把它当作可编排的进程，自己实现编排、UI 与权限；<b>取舍是完全可控但要自建外围</b>。",
        "<b>方式二：扩展现有形态</b>。用 <b>plugins / skills / slash commands / MCP</b> 注入企业知识与工具，<b>复用它的全部交互与治理</b>；取舍是被其形态约束。",
        "<b>方式三：CI 集成</b>。通过 <b>claude-code-action</b> 或自建 workflow 把它接进流水线；适合批处理与自动化，不适合交互产品。",
        "无论哪种方式，都要先统一治理面：权限与审计、成本核算、数据边界（哪些代码能出网、日志留多久）、版本 pin 与升级回归；同时评估供应商锁定——把编排与提示资产放在自己这边，换底座时迁移成本才可控。"
      ],
      plus: "选型关键：<b>先问「是否需要自己的交互形态」</b>。需要 → SDK/headless；不需要 → plugins/skills 扩展（成本最低、能继承全部治理资产）。",
      warn: "一上来就用 SDK 自建一整套——重复造权限与上下文管理的轮子，且丢掉官方治理资产。",
      follow: "追问：用 SDK 自建时，权限与 hooks 这套治理怎么平移？",
      why: "这是<b>「复用 harness」还是「重建 harness」</b>的取舍。Claude Code 的价值大量沉淀在 harness（权限、上下文管理、工具集、可观测），走 plugins/skills 扩展能零成本继承；走 SDK 则放弃它的交互层，需要自己重建 UI、权限 UI 与可观测，只保留内核能力。判断标准是<b>你的差异化在「知识/流程」还是「交互形态」</b>——前者用扩展，后者才值得自建。",
      num: "三路径：<b>Agent SDK / claude -p（自建外围）/ plugins+skills+MCP（继承治理）/ claude-code-action（CI）</b>；配置项 <b>--system-prompt、--append-system-prompt、--agents、--mcp-config、--allowedTools</b>。"
    },
    {
      q: "团队用 Claude Code 的成本越来越高，老板要你做成本控制。你会从哪些杠杆入手？",
      tag: "deep",
      a: [
        "<b>杠杆一：削减基线</b>。CLAUDE.md 控制在 200 行内、用 rules + paths 条件加载、流程外置到 skill、MCP 按需接入（<b>--strict-mcp-config</b>）——基线每小一点，每轮都省钱。",
        "<b>杠杆二：模型路由</b>。主会话用 Sonnet，检索类子代理指定 <b>Haiku</b>，只在决策点升 Opus；<b>ultrathink 只在疑难时开</b>。",
        "<b>杠杆三：减少无效轮次</b>。给明确的验证信号与 @ 精确指定文件，避免它在检索上空转；<b>同一处错误改两次就 /clear 重写</b>，别在错误方向上迭代。",
        "先度量再省钱：按项目、用户、任务类型拆分 token 与账单，设预算上限与异常用量告警（循环调用、超长会话）；能复用的用 prompt caching 与模板化，批量任务放低峰跑，并培训团队先 grep 再读、少贴整文件。"
      ],
      plus: "杠杆四：<b>硬上限</b>。批量与 CI 场景一律加 <b>--max-turns</b> 与 <b>--max-budget-usd</b>；用 <b>total_cost_usd</b> 做统计与门禁，异常任务能自动熔断。",
      warn: "只想着换便宜模型——无效轮次与臃肿基线往往才是成本大头。",
      follow: "追问：怎么在不牺牲质量的前提下判断哪个杠杆收益最大？",
      why: "coding agent 的成本结构近似 <b>轮数 × 每轮前缀长度 × 模型单价</b>。三个杠杆正好对应三项：<b>基线</b>压前缀长度、<b>路由</b>压单价、<b>有效轮次</b>压轮数；再加一层<b>上限</b>做兜底。其中轮数最容易被忽视——一次「找文件找了 8 轮」的低效会话，成本可能超过一次高质量的长会话，所以<b>上下文精确性（@、deny、子代理）本身就是成本优化</b>。",
      num: "公式 <b>轮数 × 前缀长度 × 单价</b>；四杠杆 <b>削减基线 / 模型路由 / 减少无效轮次 / --max-turns 与 --max-budget-usd 上限</b>；监控字段 <b>total_cost_usd</b>。"
    },
    {
      q: "Claude Code、Codex CLI、Cursor 都在做 agentic coding。架构差异在哪？",
      tag: "hot",
      a: [
        "<b>Claude Code</b>：<b>终端原生 + 完整治理面</b>（记忆分层、权限模式、hooks、subagents、MCP），优先可脚本化与进 CI，IDE 只是可选前端。",
        "<b>Codex CLI 类</b>：同样走终端与 headless，强调<b>沙箱与审批策略</b>的精细化，配置形态各异。",
        "<b>Cursor 类</b>：<b>编辑器原生</b>，交互与 diff 体验最强（补全、多文件改写、可视化审查），但<b>脚本化与 CI 集成是外挂的</b>而非原生。",
        "三条路线正在互相抄：IDE 加终端与 CI，CLI 加插件与可视化 diff，都接 MCP 生态；所以选型别看单点体验，看团队工作流（终端与 CI 还是编辑器）、治理需求（权限、审计、合规）和可替换性（模型无关、能否嵌入自有流水线）。"
      ],
      plus: "收敛趋势：两端在互相靠拢——<b>编辑器类产品补 headless/CI 与云端 agent，终端类产品补 IDE 插件与 diff 可视化</b>；同时 <b>AGENTS.md / SKILL.md</b> 这类开放约定正在抹平配置层的差异。",
      warn: "只比「谁家模型强/谁家便宜」——架构定位决定适用场景，差异不在模型。",
      follow: "追问：如果团队既有 IDE 重度用户又要跑 CI，你怎么选型？",
      why: "差异根源是<b>宿主选择</b>：宿主为终端 → 天然可进程化、可编排、可并行，代价是交互要靠自建渲染栈；宿主为编辑器 → 天然有 diff、选区、补全，代价是难以进 CI 与批处理。判断一个 agentic coding 工具的上限，就看它<b>能否同时覆盖「人盯着改」与「无人值守跑」</b>两种模式，以及治理资产是否只有一份真源。",
      num: "三维对比：<b>宿主（终端 vs 编辑器）/ 治理面完整度（记忆、权限、hooks、子代理）/ 可脚本化与 CI 原生度</b>；收敛点 <b>AGENTS.md、SKILL.md</b>。"
    },
    {
      q: "Claude Code 的上下文管理有哪三件事？为什么用文件系统当外部记忆，而不是数据库？",
      tag: "deep",
      a: [
        "<b>三件事</b>：上下文快满时压缩摘要、用文件系统当外部记忆、Subagent 上下文隔离。",
        "为什么是文件系统：人和模型共享同一个记忆介质——可读、可改、可 diff、可进版本控制，出问题能直接打开看；数据库对模型是黑盒，还要额外工具与 schema 才能读写。",
        "<b>代价也要说</b>：并发写会冲突、没有事务、检索靠 grep 与目录结构而不是语义索引；所以它适合「项目约定、计划、笔记」这类人机共建的状态，不适合高频写入的会话状态。",
        "<b>工程上的折中是分层</b>：短期状态放会话与检查点，长期约定放文件（CLAUDE.md、AGENTS.md、计划文件），需要语义召回的知识放检索库。"
      ],
      plus: "延伸：这也解释了为什么 CLAUDE.md 要控制长度——它每次都要进上下文，是常驻记忆而不是可检索记忆。",
      warn: "以为文件系统记忆等于 RAG——文件靠路径与关键词找，RAG 靠语义找，两者召回方式不同。",
      follow: "追问：多个 Agent 同时改同一个计划文件，怎么避免互相覆盖？",
      why: "原理：三件事对应三个时间尺度：压缩管当前窗口，文件系统管跨会话，子代理隔离管单次任务的噪声。选文件系统而非数据库，是因为它同时可读、可 diff、可版本化——人机共读的介质比查询接口更重要。",
      num: "一句话：<b>文件系统是给人机共读的，数据库是给程序读的</b>；所以约定放文件，状态放会话，语义召回放检索库。"
    }
  ]
});
