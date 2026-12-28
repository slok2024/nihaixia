# 构建笔记（数据事实，来自 _source 实际检查）

源仓库：`F:\倪海厦\_source`（git clone --depth 1 https://github.com/jangviktor-web/nihaixia.git，v2.3.4，MulanPSL-2.0）

## 数据文件清单（_source/data）
- formulas.json：{total:314, formulas:[{id,name,alias,meridian,category,components:[{name,dosage,role,clinical?}],indication,contraindication,dosage,explanation,keywords[]}]}
  - meridian 取值示例：太阳/阳明/少阳/太阴/少阴/厥阴，可含 “太阳/太阴”“太阴/肺”“外用”等组合
  - category：温里剂45 清热剂31 解表剂29 补益剂27 金疮药26 祛湿剂22 化痰剂21 倪海厦经验方20 理气剂14 泻下剂10 活血化瘀剂8 寒热并用剂7 等（共 314）
  - 约 234 方 alias 为空；components 部分有 clinical（临床剂量，如 桂枝 3钱），部分 role 缺失
- herbs.json：{version,source,excluded:[3],herbs:463 条 [{name,nature,category,action,dosage,contraindication}]}
  - category 高频：清热药81 补益药72 利水渗湿药56 活血化瘀药30 解表药28 动物药23 矿石药16 …
- acupoints.json：{total:401, acupoints:[{name,meridian,attribute,description,location,needling,moxibustion,clinicalNotes,contraindication}]}
  - meridian：足太阳膀胱经68 足阳明胃经46 足少阳胆经44 经外奇穴35 督脉29 足少阴肾经27 任脉24 手少阳三焦经23 足太阴脾经22 手阳明大肠经20 手太阳小肠经19 足厥阴肝经15 手太阴肺经11 手厥阴心包经9 手少阴心经9
- acupuncture.json：{_meta, acupuncture:{categories:[{id,name,entries:[{id,symptom,aliases[],acupoints:[{name,method}],notes,source}]}] 14 类}, penetration:[29 条 {id,name,indications[],source}]}
  - _meta: entries_kept 381, penetration_kept 29
- ear_points.json：{standard,standardName,regions:[{code,name}], points:[{name,pinyin,code,region,regionCode,location,indication}]}（_meta kept 50）
- disease_alias_index.json：{_v, entries:[{a 古病名, m:[现代病名], al:[别名], k:'gujin', note, src[], n}]} 48 条
- formula_index.json：278 个方名→{s:[宋本条号-1...], j:[金匮条目 index...], b:[{s,n}], z:[{s,n}]}（s 用 clause_(\d+).md 的编号-1 → 对应 classic_index 里 shanghan 的 title；j 对应 jingui 条目顺序 index）
- classic_index.json.gz（3.2MB，解压文本约 2.9M chars）：{v:1, entries:[1728 条 {s:shanghan|jingui|neijing|bencao|zhenjiu|guji, t:标题, a:资产路径(部分 guji 无 a，有 i), b:古籍子库(如 lingshu/zhenjiudacheng/…), x:正文}]}
  - 数量：jingui 433, guji 421, shanghan 394, bencao 335, neijing 73, zhenjiu 72
  - shanghan 前 4 条为附录；条文条目 a=assets/shanghan/clause_001.md ……
- t2s.json：繁转简映射（34KB）
- critical_illness_index.json：7 条 {title,subtitle,keywords,tags,isOverview}（对应 modules/15_critical_illness/0.前言.md、1.血癌.md、2.红斑性狼疮.md、3.脑瘤.md、4.肾衰竭尿毒症.md、5.乳癌.md、6.肝癌.md）
- 医案表 cases/00_merged_table.md：1275 行，表格行 1257+表头（| 分隔 12 列，无转义竖线）
  - 列：序号|日期|患者|主要诊断(中医)|中医病因分析(关键病机)|西医背景与观点|具体方剂剂量/治疗组成|针灸方案|中医治疗方法(原则)|疗程/结果|生活医嘱|倪海厦核心观点/评论
  - 日期多带范围如 2006-05-09至2007-10-30；有 emoji 👍❓
  - 高频诊断：癌227 肝病182 乳癌89 肝癌84 肺癌74 失眠61 心脏病43 糖尿病39 血癌35 肝硬化22 脑瘤22
  - 年度：2005:137 2006:66 2007:64 2008:795 2009:134
- 叙事医案：cases/01_cancer.md(147) 02_cardiovascular(22) 03_metabolic(12) 04_autoimmune(2) 05_neurological(3) 06_other(59)，每条 `### N. 标题` + **日期**/**疾病**/**六经**/**方剂**/**字数**/**摘要**（摘要为截断，约 150 字）
- 全文医案：modules/03_yian.md（960KB，410 个 `### 标题` 段，字段 **日期**/**疾病**/**六经**/**方剂**/**医案内容** 多段 + `> 来源：xxx.md`）
- 快速参考 references/distilled/：01-six-meridian-formulas.md(966行)、02-acupuncture-quick-ref.md(621)、03-clinical-experience.md(150)、04-acupuncture-highlights.md(1761)、05-clinical-dose-quickref.md(89)、06-clinical-dose-c99.md(142)
- 演讲/心法 modules/：10_fuyang_luntan.md(7.8KB)、11_zhongjing_xinfa.md(8.8KB)、12_stanford_jingfang.md(6.8KB)、14_yijinjing_bidu.md(9.3KB)
- 15_critical_illness/*.md：0.前言 4.5KB、1.血癌 15.5KB、2.红斑性狼疮 10.9KB、3.脑瘤 19.1KB、4.肾衰竭尿毒症 10.4KB、5.乳癌 8.7KB、6.肝癌 11KB
- SKILL.md 148KB：含表达速查卡、出处纪律、免责框原文
- expression_style.md 13.7KB：倪师口吻 DNA

## 免责框原文（固定，必须原样）
> ⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。
重症版：“已确诊患者请遵医嘱规范治疗，急性发作请立即送医”
急救版：“急救操作须由执业医师/针灸师执行，急性危重症请先拨打急救电话或立即送医，勿延误”

## 六经辨证诊断公式（references/distilled/01-six-meridian-formulas.md）
- 太阳：IF 脉浮+头项强痛+恶寒 → 太阳病。分型：中风(发热+汗出+恶风,浮缓→桂枝汤) / 伤寒(发热+无汗+恶寒+体痛,浮紧→麻黄汤) / 温病(发热而渴+不恶寒,浮数→桂枝加葛根汤)。要点：有汗vs无汗第一鉴别；酒客不可桂枝汤；有表证不可攻里。欲解时 巳至未。
- 阳明：IF 身热+汗自出+不恶寒反恶热+脉大 → 阳明病。经热(大汗+大烦渴+脉洪大→白虎汤/加人参)；腑热(腹满+便秘+谵语→承气汤类)。分层：轻 调胃承气汤 / 中 小承气汤 / 重 大承气汤（腹满痛拒按+便秘+谵语+潮热）。舌苔黄燥、大渴饮冷、中脘痛拒按、印堂痛、正头顶痛。欲解时 申至戌。
- 少阳：IF 口苦+咽干+目眩+往来寒热+胸胁苦满+呕 → 少阳病。三禁：汗之谵语 下之悸而惊 吐之烦而悸；只能和解。但见一证便是。脉弦。小柴胡汤7味（柴胡半斤/黄芩三两/半夏半升/人参三两/甘草三两/生姜三两/大枣十二枚）。欲解时 寅至辰。
- 太阴：IF 腹满+呕吐+食不下+自利(溏)+时腹自痛+不口渴 → 太阴病。代表：四逆辈、理中汤、小建中汤、桂枝加芍药汤、苓桂术甘汤。太阴vs阳明：寒/热、不渴/大渴、溏/便秘、喜按/拒按、白厚/黄燥。建中汤系列：小建中(桂枝三两 甘草二两 芍药六两 大枣十二枚 生姜三两 饴糖一升，太阳兼太阴，表阳虚，手足烦热假热，腹中痛)、黄芪建中(+黄芪，右手脉弱)、当归建中(+当归，左手脉细小无力)、大建中(蜀椒 干姜 人参 饴糖，心胸大寒痛呕不能食)。欲解时 亥至丑。
- 少阴：IF 脉微细+但欲寐+恶寒蜷卧+手足逆冷 → 少阴病。代表：麻黄附子细辛汤(反发热脉沉)、四逆汤、真武汤(炮附子+生姜，腹痛小便不利四肢沉重有水气)、附子汤(身体痛手足寒骨节痛脉沉)、肾气丸、炙甘草汤(脉结代心动悸)。自利而渴、小便色白。绝不可发汗。欲解时 子至寅。
- 少阴热化：IF 脉细数+心烦不得卧+舌红少苔 → 黄连阿胶汤(黄连四两 黄芩一两 芍药二两 阿胶二两 鸡子黄二枚)。
- 厥阴：IF 消渴+气上撞心+心中疼热+饥而不欲食+下利+手足厥逆+寒热错杂 → 厥阴病。代表：乌梅丸、当归四逆汤(手足厥寒脉细欲绝)、干姜黄芩黄连人参汤(食入口即吐)、白头翁汤(下利便脓血腥臭)、吴茱萸汤(干呕吐涎沫头痛)。治肝三法：酸(乌梅丸) 焦苦(吴茱萸汤) 甘(小建中汤)。欲解时 丑至卯。
- 合病并病表：太阳少阳→柴胡桂枝汤；太阳阳明表寒里热俱实→大青龙汤；表证轻里热重→葛根芩连汤；太阳阳明下利→葛根汤；少阳阳明→大柴胡汤；少阳太阴→柴胡桂枝干姜汤；太阳太阴并病→桂枝人参汤；三阳合病→白虎汤；太阳少阴两感→麻黄附子细辛汤；太阴少阴并病→附子理中汤；少阴厥阴并病→四逆汤合乌梅丸。
- 脉诊：浮→太阳；浮缓→太阳中风；浮紧→太阳伤寒；大/洪大→阳明；弦→少阳；浮缓/弱→太阴；微细/沉→少阴；微浮→厥阴欲愈。
- 舌诊：薄白苔正常/太阳；白厚苔津液多→太阴；黄燥苔→阳明；舌干质淡→真寒假热；舌干质燥苔黄→真热假寒。
- 真寒假热八维：两颧红界限分明/气不温/舌干质淡/脉浮数按之无力/胸腹按之不蒸手/小便清长/渴不欲饮或喜热饮/便稀溏无灼热。真热假寒：目炯炯/气温急促/舌干质燥苔黄/脉沉细兼数急/胸腹久按蒸热/小便短赤/口渴喜冷饮/便硬结肛门灼热。危重：戴阳证→白通加猪胆汁汤；阴盛格阳(饮入即吐)→通脉四逆汤；脉微欲绝→四逆汤+艾灸关元神阙。
- 六经表里/气血：太阳-少阴 多血少气；阳明-太阴 多气多血；少阳-厥阴 少血多气；太阴-阳明 多气少血；少阴-太阳 少血多气；厥阴-少阳 多血少气。
- 误治铁律：有汗用麻黄→亡阳；无汗用桂枝→邪不解；少阳汗→谵语；少阳下→悸而惊；少阴汗→亡阳；表证误下→利不止等；厥阴误下→利不止；温针过度→津液丧失。
- 快速流程图：有恶寒→脉浮?→有汗?是 桂枝汤/否 麻黄汤；脉沉→少阴兼表 麻附辛；不恶寒→恶热?→阳明(白虎/承气)；往来寒热→少阳(小柴胡)；腹满+自利+不渴→太阴；脉微细+但欲寐→舌淡苔白少阴寒化(四逆汤/真武汤)/舌红少苔少阴热化(黄连阿胶汤)；寒热错杂+饥不欲食→厥阴(乌梅丸/当归四逆汤)。
- 七步走：定表里→分阴阳→辨寒热→判传变→审体质→选方剂→精细加减。
- 消渴三消：上消 大渴 人参白虎汤(阳明)；中消 饥食百碗(阳明)；下消 饮一斗小便一斗阳不举 八味肾气丸(少阴)。
- 金匮杂病归属：痉病(葛根汤/栝蒌桂枝汤/大承气汤)、湿病(麻黄加术汤/五苓散/真武汤)、中风(小续命汤/黄芪桂枝五物汤)、历节(桂枝芍药知母汤/乌头汤)、血痹(黄芪桂枝五物汤)、虚劳(小建中汤/肾气丸/桂枝龙骨牡蛎汤)、肺痿(甘草干姜汤)、肺痈(射干麻黄汤/桔梗汤)、胸痹(栝蒌薤白白酒汤/乌头赤石脂丸)、腹满寒疝(大建中汤/附子粳米汤/大黄附子汤)、痰饮咳嗽(苓桂术甘汤/小青龙汤/十枣汤)、消渴、虚劳腰痛(八味肾气丸)。
- 倪师心法 20 条见该文件末尾（百病风之始、阳明无死证、有表证不可攻里、但见一证便是、阴不足不用滋阴要壮阳、脉舌矛盾以舌为准、见肝之病知肝传脾当先实脾等）。

## 针灸速查（02-acupuncture-quick-ref.md）
- 十二经络流注口诀：肺寅大卯胃辰宫，脾巳心午小未中，申胱酉肾心包戌，亥焦子胆丑肝通。
- 原穴：肺太渊、大肠合谷、胃冲阳、脾太白、心神门、小肠腕骨、膀胱京骨、肾太溪、心包大陵、三焦阳池、胆丘墟（?需查表）、肝太冲
- 五输穴属性：阴经 井木荥火俞土经金合水；阳经 井金荥水俞木经火合土
- 五输应用：井主心下满、荥主身热、俞主体重结痛、经主喘咳寒热、合主逆气而泻；病在脏取井、变色取荥、时间者取俞、变音取经、饮食取合、五脏不平衡取原；虚补其母、实泻其子；补井当补合、泻井当泻荥
- 子母穴示例：肺经 太渊母/尺泽子；胃经 解溪母/厉兑子(实取内庭)；脾经 大都母/商丘子；心经 少海母(实操)/神门子；膀胱 委中母/束骨子；肾经 复溜母/阴谷本；胆经 侠溪母/阳辅子；肝经 曲泉母/行间子

## 危重/急症红线（SKILL.md）
① 胸痛/胸闷 + 大汗/左臂下颌放射痛/端坐呼吸/面色苍白；② 突发半身不遂、口眼歪斜、言语不清、意识改变；③ 大出血、意识不清、持续高热抽搐、剧烈腹痛拒按、脉微欲绝伴冷汗。

## 设计决定
- 纯静态本地 HTML 应用：`F:\倪海厦\index.html` + `assets/` + `data/*.js`（window 全局变量，file:// 直接双击可用，无需服务器）。
- 页面：首页 / 六经辨证 / 方剂 / 本草 / 针灸 / 经典讲义 / 医案 / 心法速查 / 倪师问答。
- 辨证引擎：症状标签多选 + 自由文本 → 30+ 证型规则打分 → 六经归属 + 方证候选 + 鉴别 + 条文 + 医案 + 问诊补全。
- 倪师问答：本地证据检索（复刻 nishi_retrieve 思路的简化版）+ 可选接入 OpenAI 兼容 API（用户自填 key）。
- 深色/浅色主题；宣纸暖白 + 朱砂红/墨青配色。

## 已完成的脚本（进度）
已写：assets/core.js、assets/engine.js、assets/page-home.js、assets/page-bianzheng.js、assets/page-fang.js、assets/page-ben.js。
待写：assets/page-xue.js、assets/page-jing.js、assets/page-an.js、assets/page-book.js、assets/page-ask.js、assets/page-suc.js（并把 `<script src="assets/page-suc.js">` 补进 index.html，放在 page-ask.js 之前）。
待做：Node 语法检查 + Edge/Chrome headless 截图验证；README。

### core.js 对外 API（已实现）
NHX.$(sel,root) / NHX.$$ / NHX.esc / NHX.icon(name) / NHX.fmt(数字千分位) / NHX.debounce(fn,ms) / NHX.toast(msg) / NHX.copy(text)
NHX.load(...keys) → Promise（动态注入 data/*.js，键名同 FILES：stats,formulas,herbs,acupoints,acupuncture,misc,cases,yian,distilled,critical,c_shanghan,c_jingui,c_neijing,c_bencao,c_zhenjiu,c_guji,m_shanghan,m_jingui,m_neijing,m_zhenjiu,m_talks）
NHX.md2html(md) / NHX.fmt.md 未定义（用 NHX.md2html 即可）
NHX.go(hash) / NHX.render() / NHX.parseHash() → {route,params,query}
NHX.drawer({title,sub,body,after}) / NHX.closeDrawer() / NHX.modal(html)（html 内需含 .x 关闭按钮） / NHX.closeModal()
NHX.openSettings() / NHX.palette() / NHX.settings{theme,dense,apiUrl,apiKey,apiModel} / NHX.saveSettings()
NHX.pages[name]={title,render(view,params,query)}（路由：home bianzheng fang ben xue jing an book suc ask；hash 形如 #/fang/方名、#/ben/药名、#/xue/穴名、#/an?no=123、#/bianzheng?liu=太阳）

### 已实现的跨页函数
NHX.openFormula(name)（page-fang.js）→ 方剂详情抽屉，含组成/剂量/主治/禁忌/方解/条文/相关医案/同类方
NHX.openHerb(name)（page-ben.js）→ 药物详情抽屉，含性味/功用/用量/禁忌/含此药的方剂（点开→openFormula）

### engine.js 公开对象 NHX.engine = E
E.liu [{k,open,position,major,jie,color,tip,treat}]、E.liuMap
E.symGroups [{g,items:[{k,w,tags}]}]（132 症状）、E.symIndex{k:item}
E.patterns 34 个证型 {id,liu,sub,name,weight,need:[[症,权]],key[],formula,alt[],guizhi,plan,jianbie:[[名,要点]]}
E.hebing [{a,b,f,note}]、E.yanbing{cold:{title,desc,items[]},hot:{...}}、E.pulses、E.tongues、E.sevenSteps、E.xinfa(20)、E.cold6[{n,d,s,u}]、E.bingji19、E.redlines
E.extractSymptoms(text)→[症状key]；E.diagnose(syms)→{cands:[{p,score,pct? 无,hit,miss}],liuScore{六经:分},count,total}（注意 cands 元素字段是 score，不是 pct）
E.followup(cand)→[缺失症状]；E.search(q,opts)→{q,formulas:[{f,sc}],cases:[{c,sc}],clauses:[{src,x,i,sc}],yian:[{y,i,sc}],total}
E.tokenize / E.scoreText；E.voice{styleOpen[],styleMid[],close[]}；E.composeLocal(q,search) 目前只是占位，需在 page-ask.js 里重写完整版本

### 实测数据字段
- D.cases 元素：{n 序号, d 日期, p 患者, dx 主要诊断, bj 中医病因分析, xy 西医背景, f 方剂剂量, z 针灸方案, zf 中医治则, lc 疗程结果, ys 生活医嘱, gd 倪师核心观点}（1257 条，首条全为 "---"）
- D.yian 元素：{t 标题, d 日期, b 疾病, m 六经, f 方剂, c 正文 markdown}（410 篇）
- D.critical 元素：{f 文件名, md}（7 篇，首篇为前言）
- D.m_shanghan [{id:'01'|'02'|'13', t, md}]、D.m_jingui [{id:'04'|'05',t,md}]、D.m_neijing [{id:'08',t,md}]、D.m_zhenjiu [{id:'09'|'04b',t,md}]、D.m_talks [{id:'06'|'07'|'10'|'11'|'12'|'14',t,md}]
- D.c_shanghan [{t,x,no?}] 394 条（前 4 条为附录）；D.c_jingui 433；D.c_neijing 73；D.c_bencao 335；D.c_zhenjiu 72；D.c_guji 421
- D.acupoints [{n 名,m 归经,at 属性,ds 主治,lo 定位,nd 针法,mx 灸法,cn 临床笔记,ct 禁忌}]
- D.acupuncture.cats [{id,n,e:[{id,s 症状,al 别名,p:[[穴名,手法]],no 笔记?,sr 来源}]}] 14 类；D.acupuncture.pen [{id,n 名,ind 主治[],sr}]
- D.misc.ear [{n,py,cd 编码,rg 分区,rc 分区码,lo 定位,in 主治}]；earMeta{standard,standardName,source,regions[]}
- D.misc.dis [{a 古病名,m:[现代病名],al[],k,no 倪师原话?,sr[],n}] 48
- D.misc.critIdx（7 条）与 D.critical 对应；critNote


## 进度（第二轮）
已写全部页面脚本：page-home / page-bianzheng / page-fang / page-ben / page-xue / page-jing / page-an / page-book / page-suc（assets/page-suc.js 已创建但 index.html 里还没有 script 标签）。
page-ask.js 尚未写（唯一剩余页面）。
engine.js 已重写 E.composeLocal（路线A症状辨证/B方名/C条文医案/D无结果）+ redlineHit 内部函数；search 增加「原话直指方名 +3 分」加权。
core.js 已加 NHX.FILES = FILES。
app.css 已追加：.book-toc / .book-toc-list / .case-md / .chip.pick / .tag.btnlike / .reader .disclaim 样式。

### 需知细节
- 数据文件名 classics_*.js，键为 c_shanghan 等；NHX.FILES 映射已含。
- c_shanghan 条目 [{t,x}] 前 4 条无 no 字段（附录），其后 no=1..390；t 形如「一、…」；c_guji 条目含 b,i 字段。
- D.yian 的 m 多为「无」，仅约 40 篇有六经；筛选时用 indexOf。
- D.cases 第一条 n=1、字段全为 "---"，过滤掉。
- page-an 支持 #/an?no=123（自动开详情）、#/an?q=关键词。
- page-fang.js 暴露 NHX.openFormula(name)；page-ben.js 暴露 NHX.openHerb(name)；page-xue.js 暴露 NHX.openAcupoint(name)；page-an.js 暴露 NHX.openCase(no)/NHX.openYian(t)；page-jing.js 暴露 NHX.openClause(srcKey, idx)。
- page-xue 用 xtabs（acu/rx/ear 三 tab）+ 透针格 penlist（id 整数比对用 String）；ear 按 rg 分组。
- page-book：BOOKS 数组（m_shanghan 01/02/13、m_jingui 04/05、m_neijing 08、m_zhenjiu 09/04b、m_talks 06/07/10/11/12/14、critical 0..6 用数组下标），curId 形如 'm_shanghan:01'，支持 #/book/<id> 路由参数。
- page-suc：TABS 10 组（liu/six/pulses/yanbing/hebing/cold6/redlines/acu/dose/exp），support #/suc?t=xxx。需要 load 'distilled' 时按 need() 判断。
- E.composeLocal(q, search) 返回 markdown 字符串，含 **一、辨证结果** 等；E.voice = {styleOpen[4],styleMid[5],close[3]}；E.redlines 3 条 {t,d}。
- composeLocal 用到了 E.liuMap（存在）、E.followup（存在）。
- E.search 返回 {q, formulas:[{f,sc}], cases:[{c,sc}], clauses:[{src,x,i,sc}], yian:[{y,i,sc}], total}。

### 剩余待办
1. 写 assets/page-ask.js（问答页，见下节契约）
2. index.html 在 page-ask.js 之前加 `<script src="assets/page-suc.js"></script>`
3. node --check 全部 js
4. Edge headless 截图验证各个页面（用 --user-data-dir 临时目录）
5. 写 README.md（根目录）与最终更新 NOTES.md

### page-ask.js 设计契约
- NHX.pages.ask = {title:'倪师问答', render(view)}; 视图内直接放 .ask-wrap（高度 100vh-60px）。
- 结构：ask-head（标题）→ ask-log（消息流）→ ask-foot（ask-input textarea + send 按钮）+ ask-tools（联网开关 .sw i：AI 模式开关 / 清空对话 / 提示词chips）。
- 空态 ask-empty：logo、标题、说明、prompt-chips（4-6 条示例问题）。
- 消息渲染：msg(.me) → av(头像用 assets/logo.jpg 或 "我") + bub；回答 bub 内 .md 用 NHX.md2html 渲染；末尾附免责框。
- 本地模式：NHX.load('formulas','cases','yian','c_shanghan','c_jingui','c_neijing','c_bencao','c_zhenjiu','c_guji','distilled','misc') → E.search(q) → E.composeLocal(q, res) → 渲染；打字动画 .typing 三个 i。
- AI 模式（settings.useApi && apiKey）：POST `${apiUrl}/chat/completions`，model=apiModel||'qwen-plus'，messages=[system(倪师口吻+证据), user]；失败回退本地并 toast。
- 会话保存在内存（页面重渲染会丢，可存 sessionStorage 可选）。
- 回答末尾执行「证据卡」：可点击 fx-item 方剂 → NHX.openFormula(名)。

## 进度（第三轮）
- 已写 assets/page-ask.js（问答页）：ask-empty 空态示例问题、ask-log 消息流、.msg/.bub 气泡、.typing 三点动画、会话存 sessionStorage(nhx.ask.v1)、本地 composeLocal 主路径 + 可选 OpenAI 兼容 /chat/completions（apiConfigured/apiReady 两函数区分「已配置」与「已开启」）。
- 证据条：回答气泡内 .ask-evidence 含 .chip[data-f=方名]（点击 NHX.openFormula）与 .chip[data-clks=shanghan][data-cli=索引]（点击 NHX.openClause(k,i)）。
- index.html 已加 <script src="assets/page-suc.js">（在 page-ask 之前）。
- app.css 追加 .ask-src/.ask-mode/.linkbtn/.ask-evidence/.ask-ev-t/.ask-ev 等样式；.boot.hide 改为 visibility:hidden + 延迟 transition。
- core.js boot() 里 #boot 淡出后 320ms 从 DOM 移除（解决截图/遮挡问题）。
- page-home.js 修了错字「少子至寅」→「少阴子至寅」。
- engine.js 修改：
  * E.search 调方：用户原话含方名（含别名，长度≥2）→ sc += 3。
  * redlineHit 正则扩为：胸痛|胸口痛|胸闷|心口痛|胸口闷 + 大汗|冷汗|出大汗|出汗|放射|左臂|下颌；中风类加 嘴歪|说话不清；另加 吐血|便血。
  * clip() 增加剥「一二三、」序号前缀的 replace。
  * extractSymptoms 别名新增：白痰/痰白/白稀痰/稀痰/清痰→痰多清稀；黄痰/痰黄/浓痰/浓黄痰→咳痰黄稠；干咳→干咳无痰；气喘/哮喘/喘→咳喘；咳→咳嗽；喉中痰鸣/痰鸣/水鸡声→喉中水鸡声；流鼻涕/流清涕/打喷嚏→恶寒。
  * 新增证型 id='waichan_liyin' 外寒里饮 · 小青龙汤证（liu 太阳, weight .88, need: 恶寒1.5 无汗1 咳喘1.8 痰多清稀2 咳嗽1.2 干呕0.8, formula 小青龙汤, alt 射干麻黄汤/厚朴麻黄汤/苓甘五味姜辛汤）。
  * composeLocal 新增「路线 0：方剂对比」——当问题里出现≥2 个方名且含 区别|不同|…|对比|还是|哪个|怎么分|鉴别 时，输出 markdown 对照表（分类/主治/组成/方解/禁忌/临证抓手）；cmp2 按在提问中出现先后排序。
- 验证：node --check 全部通过；node 冒烟：红线用例已置顶警示；小柴胡汤命中 3.5 分领先；咳嗽白痰怕冷 → 小青龙汤证 57%；桂枝汤 vs 麻黄汤对比表正常。
- 截图验证：用 Chrome headless（require_escalated 才行）：
  "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --no-first-run --no-sandbox --disable-crash-reporter --allow-file-access-from-files --user-data-dir="F:/倪海厦/build/chrome-profile2" --window-size=1440,1000 --virtual-time-budget=8000 --screenshot=F:/倪海厦/build/shots/xx.png "file:///F:/倪海厦/index.html#/ask"
  → 首页截图 build/shots/home3.png 已确认正常（遮罩已去除，界面美观）。
  → #/ask 的 DOM dump 已确认渲染出「有事，问倪师」ask-empty。
  → 注意：hash 路由的 --screenshot 之前因旧 profile 缓存只出 27KB 同尺寸图，需换新 profile 目录（chrome-profile2）再截。
- 待办：截 #/ask #/bianzheng #/fang #/ben #/xue #/jing #/an #/book #/suc 页面截图确认；写 README.md；清理 build/shots 与 build/chrome-profile* 与 build/edge-profile 临时目录（自产物可删）。

## 进度（第四轮 · 逐页截图验证）
- 修复 engine.js symGroups 中 5 个分组把标题字段写成 k 的笔误（精神与睡眠/痰饮水气与咳嗽/脉象/舌象/体质与特殊），已改回 g。
- 修复 page-fang.js：原先未等数据加载就渲染导致「0 方」；改为先 NHX.load('formulas','cases') 再 draw(view,params)。
- 修复 page-ben.js：同样改为先 NHX.load('herbs','misc','formulas') 再 draw；顺带修卡片 na 为空时开头多一个「·」。
- 修复 page-xue.js ensure()：页签传的是数据源名（acupoints/acupuncture/misc），原函数只认 acu/rx 键，导致穴位列表为空——已兼容两种写法。
- page-ask.js：render(view, params, query) 支持 #/ask?q=问题 自动提问。
- engine.js composeLocal 路线 B：组成/主治/方解/禁忌 分行（各 P 后加 P('')），条文改为「**条文**」标题行 + 引用块，不再出现「**条文**：> …」外露。
- 截图全部确认正常（Chrome headless，单独串行跑，每次新 user-data-dir）：
  * #/ask 空态（ask.png）✓、#/ask?q=小柴胡汤治什么？（ask3.png）✓ 气泡/证据条/免责框齐全
  * #/bianzheng 六经辨证（bz3.png）✓ 分组标题正常
  * #/fang 经方库（fang3.png）✓ 314 方 + 六经/类别 chips
  * #/ben 本草库（ben2.png）✓ 463 味
  * #/xue 针灸（xue3.png）✓ 401 穴 + 归经 chips
  * #/jing 经典条文（jing.png）✓ 1728 条 六源页签
  * #/an 医案库（an.png）✓ 1257 例
  * #/suc 心法速查（suc2.png）✓ 10 组速查，六经开阖枢表正常
  * #/book 讲义全集（book.png）✓ 目录 + 正文
  * #/home 首页（home3.png）✓
- 注意：批量 for 循环并发截图会互相踩（四张同尺寸），必须逐条串行 + 每次独立 user-data-dir。
- 已知可优化（非阻塞）：路线 B 医案句「倪师当时说」后文本被截断略突兀；可以不改。
- 剩余：写 README.md；清理 build/shots、build/chrome-profile*、build/cp* 等临时目录（agent 自产物）；最终交付 index.html 给用户。
