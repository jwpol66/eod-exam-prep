const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFileSync } = require("child_process");

const ROOT = __dirname;
const DATA_PATH = path.join(ROOT, "content.json");
const MD_PATH = path.join(ROOT, "EOD_실기시험_대비정리.md");
const PRINT_HTML_PATH = path.join(ROOT, "print_doc.html");
const WEB_HTML_PATH = path.join(ROOT, "index.html");
const PDF_PATH = path.join(ROOT, "EOD_실기시험_대비정리.pdf");

const data = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));

function esc(str) {
  let s = String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  if (s.includes("①") && s.includes("②")) {
    s = s.replace(/([^\n(\[])\s*(?:[\/·]\s*)?([①②③④⑤⑥⑦⑧⑨⑩])(?=\s)/g, "$1<br/>$2");
  }
  return s;
}

/* ==================== TEXTBOOK-EXACT TABLES (WEB & PDF SHARED) ==================== */
function renderSpeedTableHtml() {
  return `
    <table class="tb-table">
      <thead>
        <tr>
          <th class="center" style="width:22%;">구분</th>
          <th class="center" style="width:26%;">연소</th>
          <th class="center" style="width:26%;">폭연</th>
          <th class="center" style="width:26%;">폭굉</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="center tb-head"><strong>반응속도 (m/sec)</strong></td>
          <td class="center"><strong>0.01</strong> <span class="tb-note">(약 1cm)</span></td>
          <td class="center"><strong>300 ~ 900</strong></td>
          <td class="center"><strong>2,000 ~ 8,000</strong></td>
        </tr>
      </tbody>
    </table>`;
}

function renderLegalDefTableHtml() {
  return `
    <table class="tb-table">
      <thead>
        <tr>
          <th colspan="2" class="center" style="width:36%;">정의</th>
          <th class="center">종류</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="center tb-head" style="width:12%;"><strong>화약</strong></td>
          <td style="width:24%;">추진적 폭발에 사용되는 화약류</td>
          <td>흑색화약, 무연화약, 콤포지트 추진제 등</td>
        </tr>
        <tr>
          <td class="center tb-head"><strong>폭약</strong></td>
          <td>파괴적 폭발에 사용되는 화약류</td>
          <td>니트로글리세린, 니트로글리콜, 면약, 다이너마이트, 초안폭약, 카알릿(카리트), 초유폭약, 함수폭약, DDNP, PETN, 뇌홍, 아지화연, TNT, RDX, 테트릴, 테트라센, 폭분, 점화약, 콤포지션 폭약 등</td>
        </tr>
        <tr>
          <td class="center tb-head"><strong>화공품</strong></td>
          <td>화약 및 폭약을 써서 만든 공작물</td>
          <td>뇌관류, 도화선, 도폭선, 꽃불류, 실탄, 공포탄, 포탄, 신호용 화공품, 미진동파쇄기, 신관, 화관 등</td>
        </tr>
      </tbody>
    </table>`;
}

function renderPerformanceClassTableHtml() {
  return `
    <table class="tb-table">
      <tbody>
        <tr>
          <td class="center tb-head" style="width:24%;"><strong>화약</strong><br/><span class="tb-note">(완성화약류,<br/>Low Explosives)</span></td>
          <td>폭연에 의해 발생되는 가스의 추진작용을 이용하여 <strong>발사약, 추진약</strong> 등으로 사용되며, 흑색화약, 무연화약, 콤포지트 추진제 등이 있다.</td>
        </tr>
        <tr>
          <td class="center tb-head"><strong>폭약</strong><br/><span class="tb-note">(맹성화약류,<br/>High Explosives)</span></td>
          <td>고온·고압 충격파를 수반하는 폭굉을 이용하여 <strong>기폭약, 폭파약, 작약</strong> 등으로 사용되며, 다이너마이트, 초안폭약, 카리트, 초유폭약, 함수폭약, DDNP, PETN, 뇌홍, 아지화연, TNT, RDX, 테트릴, 폭분, 점화약, 콤포지션 폭약 등이 있다.</td>
        </tr>
      </tbody>
    </table>`;
}

function renderCompositionClassTableHtml() {
  return `
    <table class="tb-table">
      <tbody>
        <tr>
          <td rowspan="10" class="center tb-group" style="width:14%;"><strong>혼합<br/>화약류</strong><br/><span class="tb-note">(Mix·물리적 혼합,<br/>기계적 분리)</span></td>
          <td rowspan="5" class="center tb-head" style="width:9%;"><strong>화약</strong></td>
          <td style="width:28%;">질산염을 주로 하는 화약</td>
          <td>흑색화약</td>
        </tr>
        <tr>
          <td>질산에스테르를 주로 하는 화약</td>
          <td>무연화약</td>
        </tr>
        <tr>
          <td>과염소산염을 주로 하는 화약</td>
          <td>콤포지트 추진제</td>
        </tr>
        <tr>
          <td>산화납, 과산화바륨, 크롬산염을 주로 하는 화약</td>
          <td>미진동 파쇄기의 파쇄약</td>
        </tr>
        <tr>
          <td>황산알루미늄을 주로 하는 화약</td>
          <td>플라즈마 발파용 화약</td>
        </tr>
        <tr>
          <td rowspan="5" class="center tb-head"><strong>폭약</strong></td>
          <td>질산염을 주로 하는 폭약</td>
          <td>초안폭약(질산암모늄폭약), ANFO, 함수(에멀전)폭약, 꽃불류 원료용 폭약</td>
        </tr>
        <tr>
          <td>염소산염, 과염소산염을 주로 하는 폭약</td>
          <td>염소산칼륨폭약, 카알릿(카리트)</td>
        </tr>
        <tr>
          <td>질산에스테르를 주로 하는 폭약</td>
          <td>다이너마이트</td>
        </tr>
        <tr>
          <td>니트로화합물을 주로 하는 폭약</td>
          <td>아마톨(질산암모늄+TNT), 옥톨(HMX+TNT), 암몬폭약, 콤포지션 계열 폭약(RDX 등)</td>
        </tr>
        <tr>
          <td>액체산소폭약</td>
          <td>LOX</td>
        </tr>
        <tr>
          <td rowspan="4" class="center tb-group"><strong>화합<br/>화약류</strong><br/><span class="tb-note">(Compound·화학적 결합,<br/>화학반응 분리)</span></td>
          <td colspan="2" class="tb-head"><strong>질산에스테르</strong><br/><span class="tb-note">C-O-NO₂ · 질산+알코올 · 민감</span></td>
          <td>니트로글리세린(NG), 니트로셀룰로오스(면약, NC), 니트로글리콜, PETN(펜트리트)</td>
        </tr>
        <tr>
          <td colspan="2" class="tb-head"><strong>니트로화합물</strong><br/><span class="tb-note">C-NO₂ · 둔감·안정 · 검은 연기</span></td>
          <td>TNT(트리니트로톨루엔), 피크린산, DNT(디니트로톨루엔), DNB, TNB, DNN(디니트로나프탈렌), TNN</td>
        </tr>
        <tr>
          <td colspan="2" class="tb-head"><strong>니트라민류</strong><br/><span class="tb-note">N-NO₂ · 아민+니트로 · 초고속·고위력</span></td>
          <td>RDX(헥소겐), HMX(옥토겐), 테트릴, 니트로구아니딘(NGd)</td>
        </tr>
        <tr>
          <td colspan="2" class="tb-head"><strong>그 밖의 화합화약류</strong><br/><span class="tb-note">기폭약 용도 · 극민감</span></td>
          <td>뇌홍, DDNP(디아조디니트로페놀), 테트라센 등</td>
        </tr>
      </tbody>
    </table>`;
}

function renderUsageClassTableHtml() {
  return `
    <table class="tb-table">
      <tbody>
        <tr>
          <td rowspan="5" class="center tb-group" style="width:11%;"><strong>화약<br/>·<br/>폭약</strong></td>
          <td colspan="2" class="center tb-head" style="width:20%;"><strong>점화약 · 점폭약</strong></td>
          <td>화약, 폭약을 발화 혹은 기폭시키기 위한 화약으로, 점화약·기폭약과 함께 뇌관, 도화선, 도폭선 등의 화공품을 포함하여 점화·점폭약류라 하고, 통상 <strong>기폭약</strong>이라고도 한다.</td>
        </tr>
        <tr>
          <td colspan="2" class="center tb-head"><strong>발사약 · 추진약</strong></td>
          <td>포탄 등을 화포로부터 발사하는 용도에 쓰이는 화약을 <strong>발사약</strong>이라 하며, 흑색화약, 무연화약, 콤포지트 추진약 등이 사용된다. 다만, 로켓의 경우 스스로 연소하면서 나가므로 <strong>추진약</strong>이라 한다.</td>
        </tr>
        <tr>
          <td rowspan="3" class="center tb-head" style="width:10%;"><strong>파괴약</strong></td>
          <td class="center tb-head" style="width:10%;"><strong>발파약</strong></td>
          <td>산업용으로 암석을 발파하는 데 사용하는 화약으로, 다이너마이트, 초안폭약, 카알릿(카리트), 함수폭약, ANFO 등이 있다.</td>
        </tr>
        <tr>
          <td class="center tb-head"><strong>작약</strong></td>
          <td>폭탄, 포탄, 지뢰 등에 장전하여 이들을 폭발시키기 위한 화약을 말하며, TNT, 콤포지션 B 등이 사용된다.</td>
        </tr>
        <tr>
          <td class="center tb-head"><strong>전폭약</strong></td>
          <td>폭약을 확실하게 폭굉시키기 위한 화약이며, PETN(펜트리트), 테트릴, 헥소겐(RDX) 등이 사용된다.</td>
        </tr>
        <tr>
          <td rowspan="5" class="center tb-group"><strong>화공품</strong></td>
          <td colspan="2" class="center tb-head"><strong>점화용 화공품</strong></td>
          <td>도화선, 속화선, 총용뇌관류</td>
        </tr>
        <tr>
          <td colspan="2" class="center tb-head"><strong>기폭용 화공품</strong></td>
          <td>공업뇌관, 전기뇌관, 비전기뇌관 등 뇌관류 및 도폭선</td>
        </tr>
        <tr>
          <td colspan="2" class="center tb-head"><strong>신호용 화공품</strong></td>
          <td>신호염관, 신호화전, 조명류, 연막류</td>
        </tr>
        <tr>
          <td colspan="2" class="center tb-head"><strong>관상용 화공품</strong></td>
          <td>꽃불류, 장난감용 꽃불</td>
        </tr>
        <tr>
          <td colspan="2" class="center tb-head"><strong>군사용 화공품</strong></td>
          <td>각종 탄약 및 포탄류</td>
        </tr>
      </tbody>
    </table>`;
}

function getPyroDiagramMap(isPdf) {
  const stroke = isPdf ? "#1e293b" : "currentColor";
  const muted = isPdf ? "#475569" : "#94a3b8";
  const boxBg = isPdf ? "#f8fafc" : "rgba(148,163,184,0.08)";
  const accent = isPdf ? "#b45309" : "#f59e0b";
  const blue = isPdf ? "#0369a1" : "#38bdf8";
  const green = isPdf ? "#15803d" : "#22c55e";
  const red = isPdf ? "#b91c1c" : "#ef4444";
  const cardCls = isPdf ? "box" : "law-box";
  return {
    electric: `<div class="${cardCls}" style="border-left-color:${accent}; margin-bottom:8px;">
        <strong>📐 전기뇌관(지발·순발) 구조 개략도 (점화약 → 연시약 → 기폭약 → 첨장약 → 폭파약)</strong>
        <div style="overflow-x:auto; margin-top:6px;">
          <svg viewBox="0 0 760 155" width="100%" style="max-width:760px; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 58 Q45 50 75 60" fill="none" stroke="${blue}" stroke-width="2.5"/>
            <path d="M18 82 Q45 90 75 80" fill="none" stroke="${blue}" stroke-width="2.5"/>
            <text x="12" y="114" fill="${stroke}" font-size="11.5" font-weight="700">각선 (Ø0.4mm↑)</text>
            <line x1="45" y1="88" x2="45" y2="100" stroke="${muted}" stroke-width="1"/>
            <path d="M75 44 L670 44 A26 26 0 0 1 670 96 L75 96 Z" fill="${boxBg}" stroke="${stroke}" stroke-width="2.2"/>
            <rect x="75" y="45" width="80" height="50" fill="rgba(100,116,139,0.28)" stroke="${stroke}" stroke-width="1.2"/>
            <text x="115" y="74" text-anchor="middle" fill="${stroke}" font-size="11.5" font-weight="700">색전</text>
            <text x="115" y="114" text-anchor="middle" fill="${muted}" font-size="10.5">(방수밀봉)</text>
            <rect x="155" y="45" width="105" height="50" fill="rgba(56,189,248,0.14)" stroke="${stroke}" stroke-width="1.2"/>
            <line x1="155" y1="62" x2="195" y2="64" stroke="${blue}" stroke-width="1.8"/>
            <line x1="155" y1="78" x2="195" y2="76" stroke="${blue}" stroke-width="1.8"/>
            <circle cx="204" cy="70" r="11" fill="rgba(245,158,11,0.35)" stroke="${accent}" stroke-width="1.8"/>
            <line x1="196" y1="65" x2="196" y2="75" stroke="${red}" stroke-width="1.8"/>
            <text x="207" y="34" text-anchor="middle" fill="${blue}" font-size="11" font-weight="700">다리선(Bridge) · 점화옥</text>
            <line x1="204" y1="38" x2="204" y2="57" stroke="${blue}" stroke-width="1" stroke-dasharray="2,2"/>
            <text x="207" y="114" text-anchor="middle" fill="${muted}" font-size="10">(트리니트로레졸신납)</text>
            <rect x="260" y="45" width="115" height="50" fill="rgba(245,158,11,0.22)" stroke="${stroke}" stroke-width="1.2"/>
            <text x="317" y="68" text-anchor="middle" fill="${stroke}" font-size="11.5" font-weight="700">연시장치</text>
            <text x="317" y="83" text-anchor="middle" fill="${muted}" font-size="10">(지발 · 무가스약)</text>
            <text x="317" y="114" text-anchor="middle" fill="${muted}" font-size="10">※ 순발은 생략</text>
            <rect x="375" y="45" width="135" height="50" fill="rgba(239,68,68,0.18)" stroke="${stroke}" stroke-width="1.2"/>
            <rect x="385" y="51" width="115" height="38" rx="4" fill="none" stroke="${red}" stroke-width="1.6" stroke-dasharray="4,2"/>
            <text x="442" y="73" text-anchor="middle" fill="${stroke}" font-size="11.5" font-weight="700">기폭약 (내관)</text>
            <text x="442" y="34" text-anchor="middle" fill="${red}" font-size="11" font-weight="700">내관 (밀폐도↑·유출방지)</text>
            <line x1="442" y1="38" x2="442" y2="51" stroke="${red}" stroke-width="1" stroke-dasharray="2,2"/>
            <text x="442" y="114" text-anchor="middle" fill="${muted}" font-size="10">(DDNP · 뇌홍 · 아지화연)</text>
            <path d="M510 45 L669 45 A25 25 0 0 1 669 95 L510 95 Z" fill="rgba(34,197,94,0.20)" stroke="${stroke}" stroke-width="1.2"/>
            <text x="595" y="68" text-anchor="middle" fill="${stroke}" font-size="12" font-weight="700">첨장약 (Base Charge)</text>
            <text x="595" y="84" text-anchor="middle" fill="${muted}" font-size="10">(RDX · PETN · 테트릴 · TNT)</text>
            <text x="692" y="34" text-anchor="middle" fill="${stroke}" font-size="11" font-weight="700">관체 (Shell)</text>
            <text x="692" y="114" text-anchor="middle" fill="${muted}" font-size="10">(구리 · Al · 철)</text>
            <line x1="688" y1="38" x2="678" y2="48" stroke="${muted}" stroke-width="1"/>
            <text x="380" y="142" text-anchor="middle" fill="${accent}" font-size="11.5" font-weight="800">점화 진행 방향  ▶  점화약  →  연시약(지발)  →  기폭약(Primer)  →  첨장약(Base)  →  폭파약(본체)</text>
          </svg>
        </div>
        <div style="margin-top:6px; font-size:${isPdf ? "8.2pt" : "12.5px"}; line-height:1.5;"><strong>🗣️ 구술 설명:</strong> 전기뇌관은 각선에 전류가 흐르면 다리선 저항열로 점화옥이 발화하고 연시약(순발은 생략) → 기폭약 → 첨장약 순으로 연쇄 기폭하여 본체 폭약을 폭굉시키는 뇌관입니다.</div>
      </div>`,
    nonelec: `<div class="${cardCls}" style="border-left-color:${green}; margin-bottom:8px;">
        <strong>📐 비전기식 뇌관 (시그널튜브 · Shock Tube) 구조 개략도</strong>
        <svg viewBox="0 0 380 120" width="100%" style="max-width:520px; display:block; margin:6px auto 0;" xmlns="http://www.w3.org/2000/svg">
          <rect x="12" y="48" width="105" height="16" fill="rgba(56,189,248,0.22)" stroke="${blue}" stroke-width="1.8"/>
          <line x1="14" y1="56" x2="115" y2="56" stroke="${accent}" stroke-width="1.5" stroke-dasharray="5,3"/>
          <text x="64" y="32" text-anchor="middle" fill="${blue}" font-size="10" font-weight="700">시그널튜브 (HMX+Al)</text>
          <text x="64" y="82" text-anchor="middle" fill="${muted}" font-size="9.5">폭속 2,000 m/s</text>
          <path d="M117 36 L342 36 A20 20 0 0 1 342 76 L117 76 Z" fill="${boxBg}" stroke="${stroke}" stroke-width="2"/>
          <rect x="117" y="37" width="38" height="38" fill="rgba(100,116,139,0.25)" stroke="${stroke}" stroke-width="1"/>
          <text x="136" y="60" text-anchor="middle" fill="${stroke}" font-size="9.5" font-weight="700">밀봉</text>
          <rect x="155" y="37" width="60" height="38" fill="rgba(245,158,11,0.22)" stroke="${stroke}" stroke-width="1"/>
          <text x="185" y="60" text-anchor="middle" fill="${stroke}" font-size="10" font-weight="700">연시소자</text>
          <rect x="215" y="37" width="55" height="38" fill="rgba(239,68,68,0.18)" stroke="${stroke}" stroke-width="1"/>
          <text x="242" y="60" text-anchor="middle" fill="${stroke}" font-size="10" font-weight="700">기폭약</text>
          <path d="M270 37 L341 37 A19 19 0 0 1 341 75 L270 75 Z" fill="rgba(34,197,94,0.20)" stroke="${stroke}" stroke-width="1"/>
          <text x="308" y="60" text-anchor="middle" fill="${stroke}" font-size="10" font-weight="700">첨장약</text>
          <text x="190" y="102" text-anchor="middle" fill="${muted}" font-size="10.5">정전기·미주전류·RF 안전 · 도통시험 불가 · 튜브 끝 절단 금지</text>
        </svg>
        <div style="margin-top:5px; font-size:${isPdf ? "8pt" : "12.5px"}; line-height:1.5;"><strong>🗣️ 구술 설명:</strong> 전선 대신 내벽에 미량 폭약(HMX+Al)을 코팅한 플라스틱 시그널튜브로 초속 약 2,000m의 충격파를 전달해 기폭하므로, 정전기·미주전류·무선전파에 매우 안전합니다.</div>
      </div>`,
    electronic: `<div class="${cardCls}" style="border-left-color:${blue}; margin-bottom:8px;">
        <strong>📐 전자뇌관 (IC 뇌관 · 1ms 정밀 초시) 구조 개략도</strong>
        <svg viewBox="0 0 380 120" width="100%" style="max-width:520px; display:block; margin:6px auto 0;" xmlns="http://www.w3.org/2000/svg">
          <path d="M10 48 Q28 44 48 50" fill="none" stroke="${blue}" stroke-width="2.2"/>
          <path d="M10 64 Q28 68 48 62" fill="none" stroke="${blue}" stroke-width="2.2"/>
          <text x="26" y="84" text-anchor="middle" fill="${muted}" font-size="9.5">통신 각선</text>
          <path d="M48 36 L346 36 A20 20 0 0 1 346 76 L48 76 Z" fill="${boxBg}" stroke="${stroke}" stroke-width="2"/>
          <rect x="48" y="37" width="38" height="38" fill="rgba(100,116,139,0.25)" stroke="${stroke}" stroke-width="1"/>
          <text x="67" y="60" text-anchor="middle" fill="${stroke}" font-size="9.5" font-weight="700">밀봉</text>
          <rect x="86" y="37" width="88" height="38" fill="rgba(56,189,248,0.22)" stroke="${blue}" stroke-width="1.4"/>
          <text x="130" y="54" text-anchor="middle" fill="${blue}" font-size="10" font-weight="800">IC 칩 · 커패시터</text>
          <text x="130" y="67" text-anchor="middle" fill="${muted}" font-size="8.8">(1ms 정밀 시차)</text>
          <rect x="174" y="37" width="44" height="38" fill="rgba(245,158,11,0.22)" stroke="${stroke}" stroke-width="1"/>
          <text x="196" y="60" text-anchor="middle" fill="${stroke}" font-size="9.5" font-weight="700">점화</text>
          <rect x="218" y="37" width="54" height="38" fill="rgba(239,68,68,0.18)" stroke="${stroke}" stroke-width="1"/>
          <text x="245" y="60" text-anchor="middle" fill="${stroke}" font-size="10" font-weight="700">기폭약</text>
          <path d="M272 37 L345 37 A19 19 0 0 1 345 75 L272 75 Z" fill="rgba(34,197,94,0.20)" stroke="${stroke}" stroke-width="1"/>
          <text x="311" y="60" text-anchor="middle" fill="${stroke}" font-size="10" font-weight="700">첨장약</text>
          <text x="190" y="102" text-anchor="middle" fill="${muted}" font-size="10.5">고유 ID 양방향 자가진단 · 여굴·진동·파쇄도 정밀 제어 (고가)</text>
        </svg>
        <div style="margin-top:5px; font-size:${isPdf ? "8pt" : "12.5px"}; line-height:1.5;"><strong>🗣️ 구술 설명:</strong> 화약식 연시약 대신 내장 반도체 IC 칩으로 1ms 단위 초시를 정밀 제어하고 양방향 통신으로 회로 이상을 사전 진단하는 가장 안전한 뇌관입니다.</div>
      </div>`,
    cord: `<div class="${cardCls}" style="border-left-color:${accent}; margin-bottom:8px;">
        <strong>📐 도폭선 단면 구조 (제1·2종 · 기준 폭속 5,500 m/s 이상)</strong>
        <svg viewBox="0 0 380 115" width="100%" style="max-width:520px; display:block; margin:6px auto 0;" xmlns="http://www.w3.org/2000/svg">
          <circle cx="54" cy="48" r="24" fill="rgba(56,189,248,0.22)" stroke="${blue}" stroke-width="2"/>
          <circle cx="54" cy="48" r="16" fill="rgba(34,197,94,0.16)" stroke="${muted}" stroke-width="1.2"/>
          <circle cx="54" cy="48" r="8" fill="${red}"/>
          <text x="90" y="34" fill="${blue}" font-size="11.5" font-weight="800">도폭선 (기폭용 · 폭속 5,500 m/s↑)</text>
          <text x="90" y="50" fill="${stroke}" font-size="10">• 1종: 주석·납관 + 피크린산/TNT (폭속 기준화약)</text>
          <text x="90" y="65" fill="${stroke}" font-size="10">• 2종: 섬유·PVC + RDX(H도폭선) / PETN(P도폭선)</text>
          <text x="90" y="80" fill="${muted}" font-size="9.5">• 용도: 동시발파 · PS/SB · 누설전류 우려지역 · 절단</text>
          <text x="190" y="104" text-anchor="middle" fill="${muted}" font-size="9.8">※ 분기 방향은 폭파 진행방향 일치(불명확 시 90° 직각) · 끝단 5cm↑ 이격</text>
        </svg>
        <div style="margin-top:5px; font-size:${isPdf ? "8pt" : "12.5px"}; line-height:1.5;"><strong>🗣️ 구술 설명:</strong> 도폭선은 PETN(P도폭선)·RDX(H도폭선) 심약이 초속 5,500m 이상으로 폭굉파를 전달하는 기폭용 화공품으로, 동시발파·PS/SB 공법·누설전류 위험 지역에 사용됩니다.</div>
      </div>`,
    shaped: `<div class="${cardCls}" style="border-left-color:${red}; margin-bottom:8px;">
        <strong>📐 성형폭약 (노이만 / 먼로 효과) 원리 개략도</strong>
        <svg viewBox="0 0 380 125" width="100%" style="max-width:520px; display:block; margin:6px auto 0;" xmlns="http://www.w3.org/2000/svg">
          <circle cx="32" cy="54" r="7" fill="${accent}" stroke="${stroke}" stroke-width="1.4"/>
          <text x="32" y="82" text-anchor="middle" fill="${accent}" font-size="9.5" font-weight="700">기폭점</text>
          <path d="M40 24 L205 24 L132 54 L205 84 L40 84 Z" fill="rgba(245,158,11,0.22)" stroke="${stroke}" stroke-width="1.8"/>
          <text x="92" y="50" text-anchor="middle" fill="${stroke}" font-size="10" font-weight="700">고폭속 폭약</text>
          <text x="92" y="64" text-anchor="middle" fill="${muted}" font-size="9">(HMX·RDX·PETN)</text>
          <polyline points="205,24 132,54 205,84" fill="none" stroke="${blue}" stroke-width="3.5"/>
          <text x="195" y="16" text-anchor="middle" fill="${blue}" font-size="9.5" font-weight="700">금속 라이너 (내각 45°↑ · 구리/Al/납)</text>
          <line x1="145" y1="54" x2="295" y2="54" stroke="${red}" stroke-width="3.5"/>
          <polygon points="295,48 312,54 295,60" fill="${red}"/>
          <text x="252" y="43" text-anchor="middle" fill="${red}" font-size="10" font-weight="800">금속 제트 집중</text>
          <rect x="322" y="22" width="22" height="64" fill="rgba(100,116,139,0.35)" stroke="${stroke}" stroke-width="1.5"/>
          <text x="333" y="100" text-anchor="middle" fill="${muted}" font-size="9.5">강재·철판</text>
          <text x="175" y="112" text-anchor="middle" fill="${muted}" font-size="10">폭발 에너지를 중앙 제트로 집중 → 강재·다리·철판 절단</text>
        </svg>
        <div style="margin-top:5px; font-size:${isPdf ? "8pt" : "12.5px"}; line-height:1.5;"><strong>🗣️ 구술 설명:</strong> 고폭속 폭약 앞면에 내각 45° 이상의 원추형 금속 라이너를 두어 폭발 에너지를 중앙의 초고속 금속 제트로 집중시키는 노이만(먼로) 효과로 강재·철판을 절단합니다.</div>
      </div>`
  };
}

function renderResistorColorLegendHtml(isPdf) {
  const bands = [
    { n: "0", k: "검", bg: "#111827", fg: "#ffffff", bd: "#475569" },
    { n: "1", k: "갈", bg: "#78350f", fg: "#ffffff", bd: "#92400e" },
    { n: "2", k: "빨", bg: "#dc2626", fg: "#ffffff", bd: "#ef4444" },
    { n: "3", k: "주", bg: "#f97316", fg: "#ffffff", bd: "#fb923c" },
    { n: "4", k: "노", bg: "#facc15", fg: "#111827", bd: "#ca8a04" },
    { n: "5", k: "초", bg: "#16a34a", fg: "#ffffff", bd: "#22c55e" },
    { n: "6", k: "파", bg: "#2563eb", fg: "#ffffff", bd: "#3b82f6" },
    { n: "7", k: "보", bg: "#7c3aed", fg: "#ffffff", bd: "#8b5cf6" },
    { n: "8", k: "회", bg: "#64748b", fg: "#ffffff", bd: "#94a3b8" },
    { n: "9", k: "흰", bg: "#f8fafc", fg: "#111827", bd: "#94a3b8" }
  ];
  const tol = [
    { label: "금 ±5%", bg: "#d97706", fg: "#ffffff", bd: "#f59e0b" },
    { label: "은 ±10%", bg: "#cbd5e1", fg: "#111827", bd: "#94a3b8" }
  ];
  const pad = isPdf ? "1.5px 5px" : "3px 7px";
  const fs = isPdf ? "7.4pt" : "11.5px";
  return `<div style="display:flex; flex-wrap:wrap; align-items:center; gap:${isPdf ? "3px" : "5px"}; margin-top:5px;">
    ${bands.map(b => `<span style="display:inline-block; padding:${pad}; border-radius:5px; font-size:${fs}; font-weight:800; background:${b.bg}; color:${b.fg}; border:1px solid ${b.bd};">${b.n} ${b.k}</span>`).join("")}
    <span style="font-size:${fs}; opacity:0.6; margin:0 2px;">|</span>
    ${tol.map(t => `<span style="display:inline-block; padding:${pad}; border-radius:5px; font-size:${fs}; font-weight:800; background:${t.bg}; color:${t.fg}; border:1px solid ${t.bd};">${t.label}</span>`).join("")}
  </div>`;
}

function renderResistorExamplePdfHtml() {
  return `<div style="display:flex; align-items:center; gap:12px; margin-top:5px; padding-top:5px; border-top:1px dashed #cbd5e1;">
    <svg viewBox="0 0 248 64" width="196" height="50" style="flex:0 0 auto; display:block;" xmlns="http://www.w3.org/2000/svg">
      <line x1="4" y1="24" x2="36" y2="24" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>
      <line x1="212" y1="24" x2="244" y2="24" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>
      <rect x="34" y="7" width="180" height="34" rx="13" fill="#e2c799" stroke="#a16207" stroke-width="1.8"/>
      <rect x="52" y="8" width="12" height="32" fill="#78350f"/>
      <rect x="86" y="8" width="12" height="32" fill="#111827"/>
      <rect x="122" y="8" width="12" height="32" fill="#dc2626"/>
      <rect x="174" y="8" width="11" height="32" fill="#d97706"/>
      <text x="58" y="55" text-anchor="middle" fill="#78350f" font-size="9" font-weight="800">갈(1)</text>
      <text x="92" y="55" text-anchor="middle" fill="#0f172a" font-size="9" font-weight="800">검(0)</text>
      <text x="128" y="55" text-anchor="middle" fill="#b91c1c" font-size="9" font-weight="800">빨(×10²)</text>
      <text x="180" y="55" text-anchor="middle" fill="#b45309" font-size="9" font-weight="800">금(±5%)</text>
    </svg>
    <div style="flex:1; font-size:7.5pt; line-height:1.48;">
      <div><strong>📌 읽기 예시 ① (왼쪽 그림):</strong> <span style="color:#78350f; font-weight:800;">갈(1)</span>·<span style="color:#0f172a; font-weight:800;">검(0)</span>·<span style="color:#dc2626; font-weight:800;">빨(×10²)</span>·<span style="color:#b45309; font-weight:800;">금</span> → 10 × 100 = <strong>1,000 Ω (1 kΩ) ±5%</strong></div>
      <div><strong>📌 읽기 예시 ② (LED 보호저항):</strong> 빨(2)·빨(2)·갈(×10¹)·금 → 22 × 10 = <strong>220 Ω ±5%</strong></div>
      <div><strong>📌 읽기 예시 ③ (자주 출제):</strong> 노(4)·보(7)·빨(×10²)·금 → 47 × 100 = <strong>4,700 Ω (4.7 kΩ) ±5%</strong></div>
    </div>
  </div>`;
}

function renderSemiSymbolsStripHtml(isPdf) {
  const stroke = isPdf ? "#1e293b" : "currentColor";
  const muted = isPdf ? "#475569" : "#94a3b8";
  const panelBg = isPdf ? "#f8fafc" : "rgba(148,163,184,0.08)";
  const panelBd = isPdf ? "#cbd5e1" : "rgba(148,163,184,0.28)";
  const accent = isPdf ? "#b45309" : "#f59e0b";
  const blue = isPdf ? "#0369a1" : "#38bdf8";
  const green = isPdf ? "#15803d" : "#22c55e";
  const red = isPdf ? "#b91c1c" : "#ef4444";
  const purple = isPdf ? "#6d28d9" : "#a78bfa";
  const cardCls = isPdf ? "box blue" : "law-box";
  return `<div class="${cardCls}" style="border-left-color:${blue}; margin-bottom:${isPdf ? "7px" : "10px"};">
    <strong>📐 핵심 반도체 · 정류소자 6종 회로 기호 한눈에 보기 (BJT vs MOSFET 비교 포함)</strong>
    <div style="overflow-x:auto; margin-top:6px;">
      <svg viewBox="0 0 856 134" width="100%" style="max-width:856px; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
        <!-- 1. Diode (x=4..138, cx=71) -->
        <rect x="4" y="4" width="134" height="126" rx="8" fill="${panelBg}" stroke="${panelBd}" stroke-width="1.2"/>
        <text x="71" y="21" text-anchor="middle" fill="${blue}" font-size="10.5" font-weight="800">① 다이오드 (정류)</text>
        <line x1="18" y1="64" x2="50" y2="64" stroke="${stroke}" stroke-width="2.2"/>
        <polygon points="50,49 50,79 80,64" fill="rgba(56,189,248,0.28)" stroke="${blue}" stroke-width="2"/>
        <line x1="80" y1="48" x2="80" y2="80" stroke="${stroke}" stroke-width="3"/>
        <line x1="80" y1="64" x2="124" y2="64" stroke="${stroke}" stroke-width="2.2"/>
        <text x="28" y="55" text-anchor="middle" fill="${red}" font-size="9.5" font-weight="800">A(+)</text>
        <text x="111" y="55" text-anchor="middle" fill="${blue}" font-size="9.5" font-weight="800">K(−)</text>
        <text x="71" y="103" text-anchor="middle" fill="${stroke}" font-size="9.2" font-weight="700">은·흰띠 쪽이 K(−)</text>
        <text x="71" y="117" text-anchor="middle" fill="${muted}" font-size="8.6">A(+) → K(−) 일방통행</text>

        <!-- 2. LED (x=146..280, cx=213) -->
        <rect x="146" y="4" width="134" height="126" rx="8" fill="${panelBg}" stroke="${panelBd}" stroke-width="1.2"/>
        <text x="213" y="21" text-anchor="middle" fill="${green}" font-size="10.5" font-weight="800">② LED (발광)</text>
        <line x1="160" y1="68" x2="192" y2="68" stroke="${stroke}" stroke-width="2.2"/>
        <polygon points="192,54 192,82 220,68" fill="rgba(34,197,94,0.28)" stroke="${green}" stroke-width="2"/>
        <line x1="220" y1="53" x2="220" y2="83" stroke="${stroke}" stroke-width="3"/>
        <line x1="220" y1="68" x2="266" y2="68" stroke="${stroke}" stroke-width="2.2"/>
        <line x1="208" y1="48" x2="221" y2="36" stroke="${accent}" stroke-width="1.8"/>
        <polygon points="222,35 214,37 220,43" fill="${accent}"/>
        <line x1="220" y1="52" x2="233" y2="40" stroke="${accent}" stroke-width="1.8"/>
        <polygon points="234,39 226,41 232,47" fill="${accent}"/>
        <text x="172" y="58" text-anchor="middle" fill="${red}" font-size="9" font-weight="800">긴(+)</text>
        <text x="253" y="58" text-anchor="middle" fill="${blue}" font-size="9" font-weight="800">짧(−)</text>
        <text x="213" y="103" text-anchor="middle" fill="${stroke}" font-size="9.2" font-weight="700">평면 깎인 쪽 K(−)</text>
        <text x="213" y="117" text-anchor="middle" fill="${muted}" font-size="8.6">보호저항 직렬 필수</text>

        <!-- 3. Zener (x=288..422, cx=355) -->
        <rect x="288" y="4" width="134" height="126" rx="8" fill="${panelBg}" stroke="${panelBd}" stroke-width="1.2"/>
        <text x="355" y="21" text-anchor="middle" fill="${accent}" font-size="10.5" font-weight="800">③ 제너 다이오드</text>
        <line x1="302" y1="64" x2="334" y2="64" stroke="${stroke}" stroke-width="2.2"/>
        <polygon points="334,49 334,79 364,64" fill="rgba(245,158,11,0.26)" stroke="${accent}" stroke-width="2"/>
        <polyline points="357,49 364,49 364,79 371,79" fill="none" stroke="${stroke}" stroke-width="2.6"/>
        <line x1="364" y1="64" x2="408" y2="64" stroke="${stroke}" stroke-width="2.2"/>
        <text x="312" y="55" text-anchor="middle" fill="${muted}" font-size="9.5" font-weight="700">A</text>
        <text x="396" y="55" text-anchor="middle" fill="${accent}" font-size="9.5" font-weight="800">K(Z)</text>
        <text x="355" y="103" text-anchor="middle" fill="${stroke}" font-size="9.2" font-weight="700">역방향 연결 사용</text>
        <text x="355" y="117" text-anchor="middle" fill="${muted}" font-size="8.6">정전압 유지·과전압 보호</text>

        <!-- 4. Transistor BJT NPN (x=430..564, cx=497) -->
        <rect x="430" y="4" width="134" height="126" rx="8" fill="${panelBg}" stroke="${panelBd}" stroke-width="1.2"/>
        <text x="497" y="21" text-anchor="middle" fill="${blue}" font-size="10.5" font-weight="800">④ 트랜지스터 (BJT)</text>
        <circle cx="499" cy="64" r="25" fill="none" stroke="${panelBd}" stroke-width="1.5"/>
        <line x1="452" y1="64" x2="486" y2="64" stroke="${stroke}" stroke-width="2.2"/>
        <line x1="486" y1="48" x2="486" y2="80" stroke="${stroke}" stroke-width="3"/>
        <line x1="486" y1="56" x2="513" y2="42" stroke="${stroke}" stroke-width="2.2"/>
        <line x1="513" y1="42" x2="513" y2="31" stroke="${stroke}" stroke-width="2.2"/>
        <line x1="486" y1="72" x2="513" y2="86" stroke="${stroke}" stroke-width="2.2"/>
        <line x1="513" y1="86" x2="513" y2="95" stroke="${stroke}" stroke-width="2.2"/>
        <polygon points="512,85 502,85 507,77" fill="${red}"/>
        <text x="446" y="60" text-anchor="middle" fill="${accent}" font-size="9.5" font-weight="800">B</text>
        <text x="526" y="40" text-anchor="middle" fill="${blue}" font-size="9.5" font-weight="800">C</text>
        <text x="526" y="91" text-anchor="middle" fill="${red}" font-size="9.5" font-weight="800">E</text>
        <text x="497" y="106" text-anchor="middle" fill="${stroke}" font-size="8.8" font-weight="700">나감=NPN · 들어옴=PNP</text>
        <text x="497" y="119" text-anchor="middle" fill="${muted}" font-size="8.6">전류 제어 · B가 붙음</text>

        <!-- 5. MOSFET N-ch (x=572..706, cx=639) -->
        <rect x="572" y="4" width="134" height="126" rx="8" fill="${panelBg}" stroke="${purple}" stroke-width="1.4"/>
        <text x="639" y="21" text-anchor="middle" fill="${purple}" font-size="10.5" font-weight="800">⑤ 모스펫 (MOSFET)</text>
        <circle cx="642" cy="64" r="25" fill="none" stroke="${panelBd}" stroke-width="1.5"/>
        <!-- Gate (insulated with visible gap) -->
        <line x1="592" y1="76" x2="625" y2="76" stroke="${stroke}" stroke-width="2.2"/>
        <line x1="625" y1="47" x2="625" y2="81" stroke="${purple}" stroke-width="2.4"/>
        <!-- Broken 3-segment enhancement channel separated by gap at x=633 -->
        <line x1="633" y1="46" x2="633" y2="55" stroke="${stroke}" stroke-width="2.6"/>
        <line x1="633" y1="59" x2="633" y2="69" stroke="${stroke}" stroke-width="2.6"/>
        <line x1="633" y1="73" x2="633" y2="82" stroke="${stroke}" stroke-width="2.6"/>
        <!-- Drain (top) -->
        <polyline points="633,50 656,50 656,31" fill="none" stroke="${stroke}" stroke-width="2.1"/>
        <!-- Source + Body arrow pointing IN (N-ch) -->
        <polyline points="633,77 656,77 656,95" fill="none" stroke="${stroke}" stroke-width="2.1"/>
        <polyline points="656,77 656,64 635,64" fill="none" stroke="${stroke}" stroke-width="1.8"/>
        <polygon points="635,64 643,60 643,68" fill="${purple}"/>
        <text x="586" y="73" text-anchor="middle" fill="${purple}" font-size="9.5" font-weight="800">G</text>
        <text x="669" y="40" text-anchor="middle" fill="${blue}" font-size="9.5" font-weight="800">D</text>
        <text x="669" y="91" text-anchor="middle" fill="${green}" font-size="9.5" font-weight="800">S</text>
        <text x="639" y="106" text-anchor="middle" fill="${stroke}" font-size="8.8" font-weight="700">G 떨어짐(절연 산화막)</text>
        <text x="639" y="119" text-anchor="middle" fill="${muted}" font-size="8.6">전압 제어 · 정전기 취약</text>

        <!-- 6. SCR (x=714..848, cx=781) -->
        <rect x="714" y="4" width="134" height="126" rx="8" fill="${panelBg}" stroke="${panelBd}" stroke-width="1.2"/>
        <text x="781" y="21" text-anchor="middle" fill="${red}" font-size="10.5" font-weight="800">⑥ SCR (사이리스터)</text>
        <line x1="728" y1="60" x2="760" y2="60" stroke="${stroke}" stroke-width="2.2"/>
        <polygon points="760,46 760,74 790,60" fill="rgba(239,68,68,0.22)" stroke="${red}" stroke-width="2"/>
        <line x1="790" y1="46" x2="790" y2="74" stroke="${stroke}" stroke-width="3"/>
        <line x1="790" y1="60" x2="834" y2="60" stroke="${stroke}" stroke-width="2.2"/>
        <polyline points="790,70 774,87 758,87" fill="none" stroke="${accent}" stroke-width="2.2"/>
        <text x="738" y="51" text-anchor="middle" fill="${stroke}" font-size="9.5" font-weight="800">A(+)</text>
        <text x="822" y="51" text-anchor="middle" fill="${stroke}" font-size="9.5" font-weight="800">K(−)</text>
        <text x="748" y="90" text-anchor="middle" fill="${accent}" font-size="9.5" font-weight="800">G</text>
        <text x="781" y="106" text-anchor="middle" fill="${stroke}" font-size="9" font-weight="700">G 순간 트리거 → ON</text>
        <text x="781" y="119" text-anchor="middle" fill="${muted}" font-size="8.6">전원 차단 전까지 자기유지</text>
      </svg>
    </div>
  </div>`;
}

function renderRelayDiagramHtml(isPdf) {
  const stroke = isPdf ? "#1e293b" : "currentColor";
  const muted = isPdf ? "#475569" : "#94a3b8";
  const panelBg = isPdf ? "#f8fafc" : "rgba(148,163,184,0.08)";
  const panelBd = isPdf ? "#cbd5e1" : "rgba(148,163,184,0.32)";
  const accent = isPdf ? "#b45309" : "#f59e0b";
  const blue = isPdf ? "#0369a1" : "#38bdf8";
  const green = isPdf ? "#15803d" : "#22c55e";
  const red = isPdf ? "#b91c1c" : "#ef4444";
  const cardCls = isPdf ? "box" : "law-box";
  return `<div class="${cardCls}" style="border-left-color:${accent}; margin-bottom:${isPdf ? "7px" : "10px"};">
    <strong>📐 릴레이 (Relay · 전자계전기) 절연 제어 및 COM / NO / NC 접점 구조</strong>
    <div style="overflow-x:auto; margin-top:6px;">
      <svg viewBox="0 0 740 154" width="100%" style="max-width:${isPdf ? "560px" : "740px"}; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
        <!-- Left Control Side -->
        <rect x="8" y="12" width="246" height="130" rx="8" fill="${panelBg}" stroke="${blue}" stroke-width="1.4"/>
        <text x="131" y="30" text-anchor="middle" fill="${blue}" font-size="11.5" font-weight="800">① 제어 회로 (소전류 입력)</text>
        <line x1="34" y1="62" x2="144" y2="62" stroke="${stroke}" stroke-width="2.2"/>
        <line x1="34" y1="106" x2="144" y2="106" stroke="${stroke}" stroke-width="2.2"/>
        <circle cx="34" cy="62" r="4.5" fill="${red}"/>
        <circle cx="34" cy="106" r="4.5" fill="${blue}"/>
        <text x="22" y="66" text-anchor="middle" fill="${red}" font-size="12" font-weight="900">+</text>
        <text x="22" y="110" text-anchor="middle" fill="${blue}" font-size="13" font-weight="900">−</text>
        <rect x="144" y="48" width="62" height="72" rx="6" fill="rgba(56,189,248,0.18)" stroke="${blue}" stroke-width="2"/>
        <line x1="144" y1="64" x2="206" y2="64" stroke="${blue}" stroke-width="1.4"/>
        <line x1="144" y1="78" x2="206" y2="78" stroke="${blue}" stroke-width="1.4"/>
        <line x1="144" y1="92" x2="206" y2="92" stroke="${blue}" stroke-width="1.4"/>
        <line x1="144" y1="106" x2="206" y2="106" stroke="${blue}" stroke-width="1.4"/>
        <text x="175" y="132" text-anchor="middle" fill="${stroke}" font-size="10.5" font-weight="700">전자석 코일 (Coil)</text>
        <text x="86" y="88" text-anchor="middle" fill="${muted}" font-size="10">작은 전류 인가</text>

        <!-- Isolation Barrier -->
        <line x1="296" y1="14" x2="296" y2="142" stroke="${accent}" stroke-width="1.6" stroke-dasharray="5,4"/>
        <text x="296" y="28" text-anchor="middle" fill="${accent}" font-size="10" font-weight="800">전기적 절연</text>
        <line x1="214" y1="84" x2="364" y2="84" stroke="${accent}" stroke-width="2" stroke-dasharray="4,3"/>
        <polygon points="366,84 356,79 356,89" fill="${accent}"/>
        <text x="296" y="75" text-anchor="middle" fill="${accent}" font-size="9.5" font-weight="700">자기력 구동 ▶</text>

        <!-- Right Load Side -->
        <rect x="336" y="12" width="396" height="130" rx="8" fill="${panelBg}" stroke="${green}" stroke-width="1.4"/>
        <text x="534" y="30" text-anchor="middle" fill="${green}" font-size="11.5" font-weight="800">② 부하 회로 (대전류 · 기계식 접점 COM / NO / NC)</text>

        <!-- COM terminal -->
        <line x1="354" y1="86" x2="416" y2="86" stroke="${stroke}" stroke-width="2.4"/>
        <circle cx="416" cy="86" r="5" fill="${accent}" stroke="${stroke}" stroke-width="1.5"/>
        <text x="386" y="106" text-anchor="middle" fill="${accent}" font-size="11" font-weight="800">COM (공통)</text>

        <!-- NC terminal (normally closed - resting state) -->
        <circle cx="534" cy="56" r="5" fill="${green}" stroke="${stroke}" stroke-width="1.5"/>
        <line x1="539" y1="56" x2="574" y2="56" stroke="${green}" stroke-width="2.4"/>
        <text x="582" y="60" fill="${green}" font-size="11" font-weight="800">NC (평상시 닫힘 · ON)</text>

        <!-- NO terminal (normally open) -->
        <circle cx="534" cy="116" r="5" fill="${blue}" stroke="${stroke}" stroke-width="1.5"/>
        <line x1="539" y1="116" x2="574" y2="116" stroke="${blue}" stroke-width="2.4"/>
        <text x="582" y="120" fill="${blue}" font-size="11" font-weight="800">NO (동작 시 닫힘 · OFF→ON)</text>

        <!-- Switch Armature Blade: resting on NC + dashed arrow to NO -->
        <line x1="420" y1="85" x2="529" y2="57" stroke="${green}" stroke-width="3.2"/>
        <line x1="420" y1="87" x2="527" y2="114" stroke="${blue}" stroke-width="2" stroke-dasharray="4,3"/>
        <path d="M500 72 Q508 86 500 100" fill="none" stroke="${red}" stroke-width="1.8"/>
        <polygon points="498,103 496,94 504,97" fill="${red}"/>
        <text x="480" y="90" text-anchor="end" fill="${red}" font-size="9.5" font-weight="800">여자 시 전환</text>
      </svg>
    </div>
    <div style="margin-top:5px; font-size:${isPdf ? "8pt" : "12.5px"}; line-height:1.5;"><strong>🗣️ 구술 1문장:</strong> 릴레이는 코일에 작은 제어 전류를 흘려 전자석을 만들고, 그 자기력으로 절연된 기계식 접점(<strong>COM–NO/NC</strong>)을 전환하여 소전류로 대전류 부하 회로를 안전하게 제어하는 전자기 스위치입니다.<div style="margin-top:3px; color:${isPdf ? "#15803d" : "var(--green)"}; font-size:${isPdf ? "7.4pt" : "12px"};"><strong>🔌 연결법:</strong> 왼쪽 코일 단자에 제어 전원(소전류·보호 다이오드 역병렬 권장)을 연결하고, 오른쪽은 부하 전원을 <strong>COM</strong>에 연결한 뒤 목적에 따라 <strong>NO</strong>(동작 시 ON) 또는 <strong>NC</strong>(평상시 ON) 단자를 부하와 직렬 연결합니다.</div></div>
  </div>`;
}

function renderDisruptionDiagramHtml(isPdf) {
  const stroke = isPdf ? "#1e293b" : "currentColor";
  const muted = isPdf ? "#475569" : "#94a3b8";
  const panelBg = isPdf ? "#f8fafc" : "rgba(148,163,184,0.08)";
  const panelBd = isPdf ? "#cbd5e1" : "rgba(148,163,184,0.32)";
  const accent = isPdf ? "#b45309" : "#f59e0b";
  const blue = isPdf ? "#0369a1" : "#38bdf8";
  const green = isPdf ? "#15803d" : "#22c55e";
  const red = isPdf ? "#b91c1c" : "#ef4444";
  const cardCls = isPdf ? "box blue" : "law-box";
  return `<div class="${cardCls}" style="border-left-color:${blue}; margin-bottom:${isPdf ? "7px" : "10px"};">
    <strong>📐 IED 무력화(수압 해체 · 물사출분쇄기) 배치 및 충격파 원리 개념도 (교재 p.192–196 요약)</strong>
    <div style="overflow-x:auto; margin-top:6px;">
      <svg viewBox="0 0 760 156" width="100%" style="max-width:760px; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
        <!-- Panel 1: Single Omni (Water Bottle concept) -->
        <rect x="4" y="4" width="242" height="148" rx="8" fill="${panelBg}" stroke="${panelBd}" stroke-width="1.2"/>
        <text x="125" y="21" text-anchor="middle" fill="${blue}" font-size="10.8" font-weight="800">① 단일 다방향성 (Omni 개념)</text>
        <!-- Water source -->
        <circle cx="62" cy="78" r="14" fill="rgba(56,189,248,0.28)" stroke="${blue}" stroke-width="2"/>
        <text x="62" y="82" text-anchor="middle" fill="${blue}" font-size="9.5" font-weight="800">물</text>
        <!-- 360 rings -->
        <circle cx="62" cy="78" r="24" fill="none" stroke="${blue}" stroke-width="1.2" stroke-dasharray="4,3"/>
        <circle cx="62" cy="78" r="34" fill="none" stroke="${blue}" stroke-width="1" stroke-dasharray="3,3" opacity="0.7"/>
        <!-- Arrow to weak spot -->
        <line x1="78" y1="78" x2="128" y2="78" stroke="${accent}" stroke-width="2.4"/>
        <polygon points="131,78 122,73 122,83" fill="${accent}"/>
        <!-- Target bag/case -->
        <rect x="134" y="46" width="96" height="64" rx="8" fill="rgba(239,68,68,0.12)" stroke="${red}" stroke-width="1.8"/>
        <line x1="134" y1="62" x2="134" y2="94" stroke="${accent}" stroke-width="4"/>
        <text x="182" y="74" text-anchor="middle" fill="${stroke}" font-size="10.5" font-weight="800">표적 (가방·케이스)</text>
        <text x="182" y="90" text-anchor="middle" fill="${accent}" font-size="9" font-weight="700">◀ 지퍼·입구·경첩 겨냥</text>
        <text x="125" y="130" text-anchor="middle" fill="${stroke}" font-size="9.3" font-weight="700">360° 워터제트 (표적에 에너지 50%)</text>
        <text x="125" y="143" text-anchor="middle" fill="${muted}" font-size="8.7">취약 부위 앞 배치 · 다방향성(Omni) 해체</text>

        <!-- Panel 2: Mach-Stem (Dual convergence concept) -->
        <rect x="258" y="4" width="244" height="148" rx="8" fill="${panelBg}" stroke="${accent}" stroke-width="1.4"/>
        <text x="380" y="21" text-anchor="middle" fill="${accent}" font-size="10.8" font-weight="800">② 마하 스템 (Mach-Stem 융합)</text>
        <!-- Two water sources -->
        <circle cx="304" cy="56" r="12" fill="rgba(56,189,248,0.28)" stroke="${blue}" stroke-width="2"/>
        <text x="304" y="60" text-anchor="middle" fill="${blue}" font-size="9" font-weight="800">물1</text>
        <circle cx="304" cy="100" r="12" fill="rgba(56,189,248,0.28)" stroke="${blue}" stroke-width="2"/>
        <text x="304" y="104" text-anchor="middle" fill="${blue}" font-size="9" font-weight="800">물2</text>
        <!-- Expanding shock arcs meeting in middle -->
        <circle cx="304" cy="56" r="22" fill="none" stroke="${blue}" stroke-width="1.2" stroke-dasharray="3,2"/>
        <circle cx="304" cy="100" r="22" fill="none" stroke="${blue}" stroke-width="1.2" stroke-dasharray="3,2"/>
        <!-- Combined Mach-Stem jet -->
        <line x1="322" y1="78" x2="392" y2="78" stroke="${red}" stroke-width="3.6"/>
        <polygon points="396,78 384,72 384,84" fill="${red}"/>
        <text x="355" y="71" text-anchor="middle" fill="${red}" font-size="8.8" font-weight="800">충격파 융합 제트</text>
        <!-- Thick metal target -->
        <rect x="400" y="44" width="88" height="68" rx="6" fill="rgba(100,116,139,0.22)" stroke="${stroke}" stroke-width="2.2"/>
        <text x="444" y="74" text-anchor="middle" fill="${stroke}" font-size="10" font-weight="800">두꺼운 가방</text>
        <text x="444" y="89" text-anchor="middle" fill="${muted}" font-size="9">· 금속 컨테이너</text>
        <text x="380" y="130" text-anchor="middle" fill="${stroke}" font-size="9.3" font-weight="700">2개 동시 작동 → 고속·고압 제트 형성</text>
        <text x="380" y="143" text-anchor="middle" fill="${muted}" font-size="8.7">단일 충격파보다 강한 관통·해체력</text>

        <!-- Panel 3: Point Disruption / Water Disruptor & Surface Close -->
        <rect x="514" y="4" width="242" height="148" rx="8" fill="${panelBg}" stroke="${green}" stroke-width="1.4"/>
        <text x="635" y="21" text-anchor="middle" fill="${green}" font-size="10.8" font-weight="800">③ 포인트 해체 (물사출분쇄기 · 밀착)</text>
        <!-- Water disruptor barrel -->
        <rect x="522" y="67" width="66" height="22" rx="4" fill="rgba(34,197,94,0.22)" stroke="${green}" stroke-width="1.8"/>
        <text x="555" y="81" text-anchor="middle" fill="${green}" font-size="8.6" font-weight="800">물사출분쇄기</text>
        <!-- Focused water stream -->
        <line x1="590" y1="78" x2="644" y2="78" stroke="${blue}" stroke-width="3.2"/>
        <polygon points="648,78 637,73 637,83" fill="${blue}"/>
        <text x="617" y="68" text-anchor="middle" fill="${blue}" font-size="8.6" font-weight="800">정밀 수류</text>
        <!-- Target with X-ray identified point -->
        <rect x="652" y="46" width="90" height="64" rx="6" fill="rgba(56,189,248,0.10)" stroke="${stroke}" stroke-width="1.8"/>
        <circle cx="696" cy="78" r="10" fill="rgba(245,158,11,0.32)" stroke="${accent}" stroke-width="1.8" stroke-dasharray="2,2"/>
        <text x="696" y="81" text-anchor="middle" fill="${accent}" font-size="8.5" font-weight="800">표적점</text>
        <text x="696" y="60" text-anchor="middle" fill="${muted}" font-size="8.5">X-ray 식별</text>
        <text x="635" y="130" text-anchor="middle" fill="${stroke}" font-size="9.3" font-weight="700">핵심 부위 정밀 타격 (부수피해 최소)</text>
        <text x="635" y="143" text-anchor="middle" fill="${muted}" font-size="8.7">시간 여유 · 차량 내부 · 강성 케이스</text>
      </svg>
    </div>
  </div>`;
}

/* ==================== 1. GENERATE MARKDOWN ==================== */
function buildMarkdown(d) {
  const lines = [];
  lines.push(`# ${d.meta.title}`);
  lines.push("");
  lines.push(`> **기준:** ${d.meta.subtitle}  `);
  lines.push(`> **버전:** ${d.meta.version} · **최종 업데이트:** ${d.meta.updatedAt}`);
  lines.push(`>`);
  lines.push(`> **안내:** ${d.meta.safetyNote}`);
  lines.push("");
  lines.push("---");
  lines.push("");
  lines.push("## 1. 제1과정 ① 배경지식 (20점)");
  lines.push("");
  lines.push("### 1-1. 급조폭발물(IED) 정의 및 구성요소 (EDPS+C)");
  lines.push(`- **정의:** ${d.part1Background.iedDefinition}`);
  d.part1Background.iedComponents.forEach(c => {
    lines.push(`- **${c.name}:** ${c.desc}`);
  });
  lines.push("");
  if (d.part1Background.iedClassifications) {
    const ic = d.part1Background.iedClassifications;
    lines.push("#### 1) 운반 · 배치 수단별 분류 (P · V · D 등 BIED 계열)");
    lines.push("| 약어 | 영문 명칭 | 한글 의미 | EOD 대응 포인트 |");
    lines.push("| :--- | :--- | :--- | :--- |");
    (ic.delivery || []).forEach(r => lines.push(`| **${r.code}** | ${r.eng} | **${r.kor}** | ${r.point} |`));
    lines.push("");
    lines.push("#### 2) 작동(기폭) 방식별 분류 (4대 축)");
    lines.push("| 약어 | 영문 명칭 | 한글 의미 | EOD 현장 대응 핵심 |");
    lines.push("| :--- | :--- | :--- | :--- |");
    (ic.initiation || []).forEach(r => lines.push(`| **${r.code}** | ${r.eng} | **${r.kor}** | ${r.point} |`));
    lines.push("");
    lines.push("#### 3) 실기 구술 연관 위협 개념");
    (ic.related || []).forEach(r => lines.push(`- **${r.code} (${r.kor}):** ${r.point}`));
    lines.push("");
  }
  lines.push("### 1-2. 국내외 주요 폭발물 사건 사례 및 대테러 시사점");
  lines.push("");
  const krCases = d.part1Background.cases.filter(c => c.region === "국내");
  const abroadCases = d.part1Background.cases.filter(c => c.region !== "국내");
  lines.push(`#### 1-2-1. 국내 주요 폭발물 사건 사례 (${krCases.length}건)`);
  lines.push("");
  lines.push("| No | 사건명 (연도/지역) | 개요 및 주요 특성 | 사용 폭약 / 기폭방식 | 피해 | 대테러·EOD 시사점 |");
  lines.push("| :---: | :--- | :--- | :--- | :--- | :--- |");
  krCases.forEach((c, i) => {
    lines.push(`| ${i + 1} | **${c.title}** (${c.meta}) | ${c.overview}<br>**특성:** ${c.characteristic || "-"} | **폭약:** ${c.explosive || "-"}<br>**기폭:** ${c.initiation || "-"} | ${c.damage} | ${c.lessons} |`);
  });
  lines.push("");
  lines.push(`#### 1-2-2. 국외 주요 폭발물 사건 사례 (${abroadCases.length}건)`);
  lines.push("");
  lines.push("| No | 사건명 (연도/국가) | 개요 및 주요 특성 | 사용 폭약 / 기폭방식 | 피해 | 대테러·EOD 시사점 |");
  lines.push("| :---: | :--- | :--- | :--- | :--- | :--- |");
  abroadCases.forEach((c, i) => {
    lines.push(`| ${i + 1} | **${c.title}** (${c.meta}) | ${c.overview}<br>**특성:** ${c.characteristic || "-"} | **폭약:** ${c.explosive || "-"}<br>**기폭:** ${c.initiation || "-"} | ${c.damage} | ${c.lessons} |`);
  });
  lines.push("");
  lines.push("---");
  lines.push("");
  lines.push("## 2-1. 제1과정 ②-1 일반화약학 (10점)");
  lines.push("");
  lines.push("### 2-1-1. 화약의 정의 (화학적 정의 · 법률적 정의)");
  if (d.part1Explosives.chemicalDefinition) {
    lines.push(`- **화학적 정의:** ${d.part1Explosives.chemicalDefinition}`);
    lines.push("");
    lines.push("| 구분 | 연소 | 폭연 | 폭굉 |");
    lines.push("| :---: | :---: | :---: | :---: |");
    lines.push("| **반응속도 (m/sec)** | 0.01 (약 1cm) | 300 ~ 900 | 2,000 ~ 8,000 |");
    lines.push("");
  }
  lines.push("#### 법률적 정의");
  lines.push("| 구분 | 정의 | 종류 |");
  lines.push("| :---: | :--- | :--- |");
  lines.push("| **화약** | 추진적 폭발에 사용되는 화약류 | 흑색화약, 무연화약, 콤포지트 추진제 등 |");
  lines.push("| **폭약** | 파괴적 폭발에 사용되는 화약류 | 니트로글리세린, 니트로글리콜, 면약, 다이너마이트, 초안폭약, 카알릿(카리트), 초유폭약, 함수폭약, DDNP, PETN, 뇌홍, 아지화연, TNT, RDX, 테트릴, 테트라센, 폭분, 점화약, 콤포지션 폭약 등 |");
  lines.push("| **화공품** | 화약 및 폭약을 써서 만든 공작물 | 뇌관류, 도화선, 도폭선, 꽃불류, 실탄, 공포탄, 포탄, 신호용 화공품, 미진동파쇄기, 신관, 화관 등 |");
  lines.push("- **[발파 표준안전 작업지침 제2조 보충 정의]** 화약(추진적 폭발 용도) · 폭약(파괴적 폭발 용도) · 화공품(화약 및 폭약을 사용 목적에 맞도록 섬유나 플라스틱으로 피복하거나, 통이나 관에 채우는 방법 등으로 가공한 공작물)");
  lines.push("");
  lines.push("### 2-1-2. 화약의 분류 (성능 · 조성 · 용도)");
  lines.push("#### 1) 성능에 의한 분류");
  lines.push("| 구분 | 특성 및 종류 |");
  lines.push("| :---: | :--- |");
  lines.push("| **화약 (완성화약류, Low Explosives)** | 폭연에 의해 발생되는 가스의 추진작용을 이용하여 발사약, 추진약 등으로 사용되며, 흑색화약, 무연화약, 콤포지트 추진제 등이 있다. |");
  lines.push("| **폭약 (맹성화약류, High Explosives)** | 고온·고압 충격파를 수반하는 폭굉을 이용하여 기폭약, 폭파약, 작약 등으로 사용되며, 다이너마이트, 초안폭약, 카리트, 초유폭약, 함수폭약, DDNP, PETN, 뇌홍, 아지화연, TNT, RDX, 테트릴, 폭분, 점화약, 콤포지션 폭약 등이 있다. |");
  lines.push("");
  if (d.part1Explosives.compositionClass) {
    lines.push("#### 2) 조성에 의한 분류 (혼합화약류 vs 화합화약류)");
    lines.push(`- **${d.part1Explosives.compositionClass.mixtureNote}**`);
    lines.push(`- **${d.part1Explosives.compositionClass.compoundNote}**`);
    lines.push("");
    lines.push("| 대분류 | 세부 조성 | 대표 화약류 |");
    lines.push("| :--- | :--- | :--- |");
    d.part1Explosives.compositionClass.rows.forEach(r => {
      lines.push(`| **${r.major}** | ${r.sub} | ${r.examples} |`);
    });
    lines.push("");
  }
  if (d.part1Explosives.usageClass) {
    lines.push("#### 3) 용도에 의한 분류");
    lines.push("");
    lines.push("| 구분 | 세부 분류 | 정의 및 대표 종류 |");
    lines.push("| :--- | :--- | :--- |");
    d.part1Explosives.usageClass.forEach(u => {
      lines.push(`| **${u.group}** | **${u.sub}** | ${u.desc} |`);
    });
    lines.push("");
  }
  if (d.part1Explosives.explosiveSpecs && d.part1Explosives.explosiveSpecs.length > 0) {
    lines.push("#### 4) 주요 화약·폭약 물성 및 특성 비교표");
    lines.push("");
    lines.push("| 명칭 (주성분·분자식) | 형상 | 폭속 / 위력계수(RE) | 발화점 / 응고·융점 | 폭발 시 연기 | 🎯 주요 용도 및 특성 |");
    lines.push("| :--- | :--- | :--- | :--- | :--- | :--- |");
    d.part1Explosives.explosiveSpecs.forEach(sp => {
      const traitsStr = (sp.traits || []).join(" / ");
      const usageStr = sp.usage ? `🎯 **용도:** ${sp.usage}<br>` : "";
      const reStr = sp.re ? `<br>**RE(TNT=1):** ${sp.re}` : "";
      lines.push(`| **${sp.name}**<br>\`${sp.formula}\` | ${sp.form} | ${sp.vod}${reStr} | 발화: ${sp.ignition}<br>응고·융점: ${sp.freezing} | ${sp.smoke || "-"} | ${usageStr}${traitsStr} |`);
    });
    lines.push("");
  }
  lines.push("### 2-1-3. 폭발의 기본원리, 효과 및 안전절차");
  lines.push("");
  if (d.part1Explosives.explosionPrinciples) {
    const ep = d.part1Explosives.explosionPrinciples;
    lines.push("#### 폭발의 기본원리 (구술 3단계 핵심)");
    lines.push(`- **1단계 · 폭발의 기본 원리 (구술 한 문장):** ${ep.concept}`);
    if (ep.moelExplosionDef) {
      lines.push(`  - **발파 표준안전 작업지침 정의:** ${ep.moelExplosionDef}`);
    }
    if (ep.fourSteps && ep.fourSteps.length) {
      ep.fourSteps.forEach(st => lines.push(`  - ${st}`));
    }
    lines.push("- **2단계 · 화학적 폭발의 3대 성립 조건:**");
    ep.threeConditions.forEach(c => lines.push(`  - ${c}`));
    lines.push(`  - *${ep.oxygenNote}*`);
    lines.push("- **3단계 · 반응 전파 원리 (연소 → 폭연 → 폭굉):**");
    lines.push("");
  }
  lines.push("| 구분 | 반응 전파 속도 | 전달 메커니즘 | 주요 특징 |");
  lines.push("| :--- | :--- | :--- | :--- |");
  d.part1Explosives.combustionCompare.forEach(r => {
    lines.push(`| **${r.type}** | ${r.speed} | ${r.mechanism} | ${r.feature} |`);
  });
  lines.push("");
  d.part1Explosives.effects.forEach(e => lines.push(`- ${e}`));
  lines.push("");
  lines.push("#### EOD 현장 폭발물 대응 안전절차 (폭발 효과로부터 보호)");
  (d.part1Explosives.safetyProcedures || []).forEach(s => lines.push(`- ${s}`));
  lines.push("");
  if (d.part1Explosives.explosionEffectsDetail) {
    const eed = d.part1Explosives.explosionEffectsDetail;
    lines.push(`#### 폭발의 3대 효과 상세 요약 (${eed.source})`);
    (eed.threeEffects || []).forEach(ef => {
      lines.push(`##### ${ef.title}`);
      (ef.points || []).forEach(p => lines.push(`- ${p}`));
      lines.push("");
    });
    if (eed.phaseExplosions) {
      lines.push("#### 기상폭발 · 응상폭발 · 분진폭발");
      lines.push(`- **${eed.phaseExplosions.gasPhase}**`);
      lines.push(`- **${eed.phaseExplosions.condensedPhase}**`);
      lines.push("| 구분 (공기 비중 = 1.0 기준) | 주요 기상폭발성 가스 · 유증기 비중 |");
      lines.push("| :--- | :--- |");
      (eed.phaseExplosions.gasGravityTable || []).forEach(r => lines.push(`| **${r.group}** | ${r.items} |`));
      lines.push("");
    }
    if (eed.dustExplosion) {
      lines.push(`- **분진폭발 원리:** ${eed.dustExplosion.mechanism}`);
      lines.push(`- **분진폭발 연쇄 단계:** ${eed.dustExplosion.chainSteps}`);
      lines.push("| 연소단계 | 내용 |");
      lines.push("| :--- | :--- |");
      (eed.dustExplosion.combustionTypes || []).forEach(r => lines.push(`| **${r.stage}** | ${r.desc} |`));
      lines.push("");
    }
  }

  if (d.part1Explosives.pyrotechnicsByItem && d.part1Explosives.pyrotechnicsByItem.length) {
    lines.push("### 2-1-4. 화공품류(뇌관 · 도폭선 등) 품목별 구조 · 특성 · 성능시험");
    lines.push("");
    d.part1Explosives.pyrotechnicsByItem.forEach(item => {
      lines.push(`#### ${item.tabLabel} — ${item.title}`);
      lines.push(`- **작동 에너지:** ${item.energy}`);
      lines.push(`- **내부 구조:** ${item.structure}`);
      lines.push("- **주요 특성:**");
      (item.features || []).forEach(f => lines.push(`  - ${f}`));
      lines.push("- **전용 성능시험 · 점검:**");
      (item.tests || []).forEach(t => lines.push(`  - **${t.name}:** ${t.criteria}`));
      lines.push("- **취급 주의사항:**");
      (item.safety || []).forEach(s => lines.push(`  - ${s}`));
      lines.push("");
    });
  }

  if (d.part1Explosives.performanceTestsGuide) {
    const pt = d.part1Explosives.performanceTestsGuide;
    lines.push("### 2-1-5. 화약·폭약 공통 6대 성능시험");
    lines.push("");
    lines.push("| 구분 | 대표 시험법 | 시험 방법 및 측정 지표 | 핵심 평가 목적 |");
    lines.push("| :--- | :--- | :--- | :--- |");
    pt.explosiveTests.forEach(t => {
      lines.push(`| **${t.category}** | ${t.testName} | ${t.methodAndMetric} | ${t.keyPoint} |`);
    });
    lines.push("");
  }

  lines.push("---");
  lines.push("");
  lines.push("## 2-2. 제1과정 ②-2 사용·저장·운반·발파·폐기 (10점)");
  lines.push("");
  lines.push("### 2-2-1. 화약류 사용·저장·운반 방법 및 발파·폐기 시 기술상의 기준 (「총포·도검·화약류 등의 안전관리에 관한 법률」)");
  if (d.part1Explosives.firearmsLaw) {
    const fl = d.part1Explosives.firearmsLaw;
    [
      { label: "1) 사용 · 취급", list: fl.use },
      { label: "2) 저장", list: fl.store },
      { label: "3) 운반 · 적재 · 표지", list: fl.trans },
      { label: "4) 발파 · 초유폭약", list: fl.blasting },
      { label: "5) 전기발파 · 대발파", list: fl.elecLarge },
      { label: "6) 불발 · 발파 후 조치 · 폐기", list: fl.misfireDisposal }
    ].forEach(grp => {
      lines.push(`#### ${grp.label}`);
      (grp.list || []).forEach(art => {
        lines.push(`**${art.article}**`);
        if (art.intro) lines.push(`> ${art.intro}`);
        (art.clauses || []).forEach(cl => lines.push(`- ${cl}`));
        lines.push("");
      });
    });
  }
  if (d.part1Explosives.standardBlastingGuideline) {
    const sbg = d.part1Explosives.standardBlastingGuideline;
    lines.push(`### 2-2-2. ${sbg.title} 전문 (${sbg.meta})`);
    lines.push("");
    (sbg.chapters || []).forEach(ch => {
      lines.push(`#### ${ch.title}`);
      (ch.sections || []).forEach(sec => {
        if (sec.sectionTitle) lines.push(`##### ${sec.sectionTitle}`);
        (sec.articles || []).forEach(a => {
          lines.push(`**${a.heading}**`);
          (a.lines || []).forEach(ln => lines.push(`- ${ln}`));
          lines.push("");
        });
      });
    });
    (sbg.appendices || []).forEach(ap => {
      lines.push(`#### ${ap.title}`);
      if (ap.lines) ap.lines.forEach(ln => lines.push(`- ${ln}`));
      if (ap.tableRows) {
        lines.push("| 작업의 종류 | 대책 |");
        lines.push("| :--- | :--- |");
        ap.tableRows.forEach(r => lines.push(`| **${r.work}** | ${r.measures.join("<br>")} |`));
      }
      if (ap.subTables) {
        ap.subTables.forEach(st => {
          lines.push(`##### ${st.subTitle}`);
          lines.push("| 원 인 | 대 책 |");
          lines.push("| :--- | :--- |");
          st.rows.forEach(r => lines.push(`| ${r.cause.replace(/\n/g, "<br>")} | ${r.action.replace(/\n/g, "<br>")} |`));
        });
      }
      lines.push("");
    });
  }
  if (d.part1Explosives.blastingGuide) {
    const bg = d.part1Explosives.blastingGuide;
    lines.push("### 2-2-3. 화약류 발파 방법 교재 핵심 정리 (교재 제2장 p.114~120)");
    lines.push(`- **표준 발파 순서 (10단계):** ${bg.sequence}`);
    lines.push("");
    lines.push("#### 1) 천공위치 선정 및 천공");
    lines.push(`- **선정 기준:** ${bg.drilling.position}`);
    lines.push(`- **단위체적당 소비 에너지:** \`${bg.drilling.energyFormula}\``);
    bg.drilling.rules.forEach(r => lines.push(`- [천공 준수] ${r}`));
    lines.push("");
    lines.push("#### 2) 전폭약포·천공점검·장전 및 폭약 선정·기폭점");
    bg.charging.prepAndCheck.forEach(x => lines.push(`- ${x}`));
    bg.charging.densityAndSafety.forEach(x => lines.push(`- ${x}`));
    lines.push("- **폭약 선정 기준:** " + bg.charging.explosiveSelection.join(" / "));
    bg.charging.anfoRules.forEach(x => lines.push(`- [ANFO 기준] ${x}`));
    lines.push("- **뇌관의 기폭작용 3가지:** " + bg.charging.detonatorActions.join(" / "));
    bg.charging.initiationTypes.forEach(x => lines.push(`- **${x.type}:** ${x.desc}`));
    lines.push("");
    lines.push("#### 3) 전색 · 대피 및 경계 · 대발파 사전 검토");
    bg.stemmingAndGuard.stemming.forEach(x => lines.push(`- ${x}`));
    lines.push("- **대피장소 3조건:** " + bg.stemmingAndGuard.shelterConditions.join(" / "));
    lines.push("- **경계원 확인사항 4가지:** " + bg.stemmingAndGuard.guardChecks.join(" / "));
    lines.push("- **대발파 사전 검토 4가지:** " + bg.stemmingAndGuard.largeBlastReview.join(" / "));
    lines.push("");
    lines.push("#### 4) 결선·점화 · 미주전류 · 소요전압 · 비전기/전자뇌관");
    lines.push("");
    lines.push("| 결선 방식 | 장점 | 단점 |");
    lines.push("| :---: | :--- | :--- |");
    bg.wiringAndFiring.wiringCompare.forEach(w => {
      lines.push(`| **${w.type}** | ${w.pros.join("<br>")} | ${w.cons.join("<br>")} |`);
    });
    lines.push("");
    if (bg.wiringAndFiring.resistanceCalc) {
      const rc = bg.wiringAndFiring.resistanceCalc;
      lines.push(`- **${rc.seriesFormula}**`);
      lines.push(`- **${rc.parallelFormula}**`);
      rc.basicRules.forEach(x => lines.push(`- [회로 기초] ${x}`));
      lines.push("- **각선 길이별 전기뇌관 저항:** " + rc.wireLengthRef.join(" / "));
      rc.detCordUses.forEach(x => lines.push(`- [도폭선] ${x}`));
    }
    lines.push(`- **미주전류 기준:** ${bg.wiringAndFiring.strayCurrent}`);
    lines.push("- **전기발파 위험 환경:** " + bg.wiringAndFiring.dangerEnv.join(" / "));
    bg.wiringAndFiring.postElectricBlast.forEach(x => lines.push(`- [전기발파 후] ${x}`));
    bg.wiringAndFiring.voltageFormulas.forEach(v => lines.push(`- **소요전압 (${v.type}):** \`${v.formula}\``));
    lines.push(`  - *(${bg.wiringAndFiring.voltageLegend})*`);
    bg.wiringAndFiring.nonElectric.forEach(x => lines.push(`- [비전기식] ${x}`));
    bg.wiringAndFiring.leadWireRules.forEach(x => lines.push(`- [모선 배선] ${x}`));
    lines.push("- **전자뇌관 특징:** " + bg.wiringAndFiring.electronicDetonator.join(" / "));
    lines.push("");
    lines.push("#### 5) 발파 확인 · 불발/잔류약 원인 및 불발 시 처리 방법");
    lines.push("- **불발 원인:** " + bg.checkAndMisfire.misfireCauses.join(" / "));
    bg.checkAndMisfire.residualCauses.forEach(x => lines.push(`- [잔류약 원인] ${x}`));
    bg.checkAndMisfire.misfireHandling.forEach(x => lines.push(`- [불발 처리] ${x}`));
    lines.push("- **여기저기 불폭 원인:** " + bg.checkAndMisfire.scatteredMisfireCauses.join(" / "));
    lines.push("- **직렬 결선 불발 원인:** " + bg.checkAndMisfire.seriesMisfireCauses.join(" / "));
    lines.push("");
  }
  lines.push("---");
  lines.push("");
  lines.push("## 3. 제1과정 ③ 회로 이론 (10점)");
  lines.push("");
  if (d.part1Circuit.basics) {
    const cb = d.part1Circuit.basics;
    lines.push("### 3-1. 전기전자 기초 개념 (구술 15초 컷 · EOD 심화)");
    lines.push(`- **🗣️ 옴의 법칙 연결 구술 모범 답안:** ${cb.oralScript}`);
    lines.push("");
    lines.push("| 항목 | 기호 / 단위 | 감독관용 1문장 구술 답변 | EOD 가산 포인트 |");
    lines.push("| :--- | :---: | :--- | :--- |");
    (cb.threeElements || []).forEach(e => lines.push(`| **${e.name}** | \`${e.sym}\` | ${e.oral} | ${e.eod} |`));
    lines.push("");
    (cb.followUpBasics || []).forEach(x => lines.push(`- ${x}`));
    (cb.powerAndAcDc || []).forEach(x => lines.push(`- ${x}`));
    lines.push("");
    lines.push("| 구분 | 직렬 연결 | 병렬 연결 |");
    lines.push("| :---: | :--- | :--- |");
    (cb.seriesParallel || []).forEach(r => lines.push(`| **${r.item}** | ${r.series} | ${r.parallel} |`));
    lines.push("");
    (cb.materialsAndStates || []).forEach(x => lines.push(`- ${x}`));
    lines.push("");
    (cb.eodDeepDives || []).forEach(dd => {
      lines.push(`#### ${dd.title}`);
      (dd.points || []).forEach(p => lines.push(`- ${p}`));
      lines.push("");
    });
  }
  lines.push("### 3-2. 전기전자 기본 법칙");
  lines.push("");
  lines.push("| 법칙 | 공식 | 핵심 설명 |");
  lines.push("| :--- | :---: | :--- |");
  d.part1Circuit.laws.forEach(l => {
    lines.push(`| **${l.name}** | \`${l.formula}\` | ${l.desc} |`);
  });
  lines.push("");
  lines.push("### 3-3. 일반 전자 회로 구성요소 (스위치 · 정류소자 · 트랜지스터 등)");
  lines.push("");
  if (d.part1Circuit.componentGuide) {
    const cg = d.part1Circuit.componentGuide;
    lines.push(`> **🗣️ 전체 요약:** ${cg.oralOverview}`);
    lines.push("");
    lines.push("#### 1) 수동소자 3대장 (저항 · 콘덴서 · 코일) 및 4색띠 저항 판독");
    lines.push("| 소자 | 기호 / 단위 | 구술 1문장 정의 | DC / AC 특성 | 극성 · 실물 구분 & EOD 포인트 |");
    lines.push("| :--- | :---: | :--- | :--- | :--- |");
    (cg.passive || []).forEach(p => {
      lines.push(`| **${p.name}** | \`${p.sym}\` | ${p.oral}${p.conn ? `<br/>**🔌 연결법:** ${p.conn}` : ""} | ${p.dcAc} | ${p.detail} |`);
    });
    lines.push("");
    lines.push(`- **4색띠 저항 암기:** ${cg.resistorColorTip}`);
    lines.push("");
    lines.push("#### 2) 반도체 · 정류소자 · 트랜지스터(BJT) · 모스펫(MOSFET) · SCR");
    lines.push("| 소자 | 단자 / 극성 | 구술 1문장 정의 | 주요 역할 | 실물 구분 · 구술 포인트 |");
    lines.push("| :--- | :--- | :--- | :--- | :--- |");
    (cg.semiconductors || []).forEach(s => {
      lines.push(`| **${s.name}** | ${s.pins} | ${s.oral}${s.conn ? `<br/>**🔌 연결법:** ${s.conn}` : ""} | ${s.roles} | ${s.check} |`);
    });
    lines.push("");
    lines.push("#### 3) 릴레이(COM / NO / NC) · 각종 스위치 · 전자 센서 · 타이머 IC");
    lines.push(`- **릴레이 구술 1문장:** ${cg.relayOral}`);
    (cg.switchContacts || []).forEach(sc => lines.push(`- **${sc.term}:** ${sc.desc}`));
    lines.push("");
    lines.push("| 구분 | 주요 소자 종류 | 작동 원리 및 핵심 특성 |");
    lines.push("| :--- | :--- | :--- |");
    (cg.switchesAndSensors || []).forEach(sw => {
      lines.push(`| **${sw.category}** | ${sw.types} | ${sw.principle}${sw.conn ? `<br/>**🔌 연결법:** ${sw.conn}` : ""} |`);
    });
    lines.push("");
    lines.push("**💡 EOD 현장 식별·안전 포인트:**");
    (cg.eodIdentificationTips || []).forEach(t => lines.push(`- ${t}`));
    lines.push("");
  } else {
    d.part1Circuit.components.forEach(comp => {
      lines.push(`#### ${comp.title}`);
      comp.items.forEach(it => lines.push(`- ${it}`));
      lines.push("");
    });
  }
  lines.push("---");
  lines.push("");
  lines.push("## 4. 제2과정 실습·구술 (발파 절차 · 급조폭발물 처리 방법)");
  lines.push("");
  if (d.part2Practical.blastingProcedure) {
    const bp = d.part2Practical.blastingProcedure;
    lines.push("### 4-1. 발파 절차 (구술 요약)");
    lines.push(`> **전체 순서:** ${bp.summaryOrder}`);
    lines.push("");
    (bp.steps || []).forEach(s => lines.push(`- **${s.step}:** ${s.text}`));
    lines.push("");
  }
  if (d.part2Practical.primerAndSafetyGuide) {
    const ps = d.part2Practical.primerAndSafetyGuide;
    lines.push("### 4-2. 전폭약포 제작 · 도폭선 · 전기뇌관 점검 및 안전수칙");
    [ps.primerOutline, ps.detcordOutline, ps.detonatorResistance, ps.safetyRules].forEach(sec => {
      if (!sec) return;
      lines.push(`#### ${sec.title}`);
      (sec.items || []).forEach(it => lines.push(`- ${it}`));
      lines.push("");
    });
  }
  if (d.part2Practical.disposalMethods) {
    const dm = d.part2Practical.disposalMethods;
    lines.push("### 4-3. 급조폭발물(IED) 처리 방법 및 고려사항");
    lines.push(`> ${dm.intro}`);
    lines.push("");
    (dm.methods || []).forEach(m => {
      lines.push(`- **${m.name}**`);
      lines.push(`  - 적용 요건: ${m.when}`);
      lines.push(`  - 설명: ${m.desc}`);
    });
    lines.push("");
    lines.push("#### 처리 시 핵심 고려사항 (현장 처리 vs 이동 처리)");
    (dm.considerations || []).forEach(c => lines.push(`- ${c}`));
    lines.push("");
  }
  if (d.part2Practical.disruptionGuide) {
    const dg = d.part2Practical.disruptionGuide;
    lines.push("### 4-4. IED 급조처리 · 물사출분쇄기 해체 분류 및 원리 (교재 p.192–196)");
    (dg.classification || []).forEach(cl => {
      lines.push(`#### ${cl.type}`);
      (cl.when || []).forEach(w => lines.push(`- ${w}`));
    });
    lines.push("#### 다방향성(Omni) · 마하 스템(Mach-Stem) 원리 및 배치 개념");
    (dg.omniAndMachStem || []).forEach(x => lines.push(`- ${x}`));
    lines.push("#### 다방향성 운용 3대 고려사항");
    (dg.considerations || []).forEach(x => lines.push(`- ${x}`));
    lines.push("");
  }
  lines.push("---");
  lines.push("");
  lines.push("## 5. 구술 예상문제 핵심 Q&A");
  lines.push("");
  d.flashcards.forEach((fc, i) => {
    lines.push(`**Q${i + 1}. [${fc.cat}] ${fc.q}**  `);
    lines.push(`A. ${fc.a}`);
    lines.push("");
  });

  if (d.customMaterials && d.customMaterials.length > 0) {
    lines.push("---");
    lines.push("");
    lines.push("## 6. 나만의 노트");
    lines.push("");
    d.customMaterials.forEach((m, idx) => {
      lines.push(`### ${idx + 1}. [${m.category}] ${m.title}`);
      if (m.source) lines.push(`> 출처/날짜: ${m.source}`);
      lines.push("");
      if (m.summary) lines.push(m.summary);
      if (m.points && m.points.length) {
        lines.push("");
        m.points.forEach(pt => lines.push(`- ${pt}`));
      }
      lines.push("");
    });
  }

  lines.push("---");
  lines.push("");
  lines.push("## 부록. 폭발물처리요원 실기시험 채점표 (참고용)");
  lines.push("");
  lines.push("| 과정 | 종목 | 시간 | 배점 | 측정내용 |");
  lines.push("| :--- | :--- | :---: | :---: | :--- |");
  d.scoreItems.forEach(item => {
    const partLabel = item.part === 1 ? "제1과정(구술)" : "제2과정(실습·구술)";
    lines.push(`| ${partLabel} | **${item.name}** | ${item.time} | **${item.max}점** | ${item.desc} |`);
  });
  lines.push("");
  lines.push("### 항목별 등급 배점 기준");
  lines.push("| 구분 | 우수(100%) | 양호(80%) | 보통(60%) | 미흡(40%) | 취약(20%) | 미응답(0%) |");
  lines.push("| :---: | :---: | :---: | :---: | :---: | :---: | :---: |");
  lines.push("| 20점 만점 | 20 | 16 | 12 | 8 | 4 | 0 |");
  lines.push("| 15점 만점 | 15 | 12 | 9 | 6 | 3 | 0 |");
  lines.push("| 10점 만점 | 10 | 8 | 6 | 4 | 2 | 0 |");
  lines.push("| 5점 만점(참고) | 5 | 4 | 3 | 2 | 1 | 0 |");
  lines.push("");
  lines.push(`- **과락 기준:** ${d.meta.passRule}`);

  return lines.join("\n");
}

/* ==================== 2. GENERATE PRINT / PDF HTML ==================== */
function buildPrintHtml(d) {
  const customSection =
    d.customMaterials && d.customMaterials.length > 0
      ? `
    <div class="page-break"></div>
    <section>
      <h2>6. 나만의 노트</h2>
      ${d.customMaterials
        .map(
          (m, i) => `
        <div class="box">
          <h3>${i + 1}. [${esc(m.category)}] ${esc(m.title)}</h3>
          ${m.source ? `<div class="muted" style="margin-bottom:4px;">출처/날짜: ${esc(m.source)}</div>` : ""}
          ${m.summary ? `<p style="margin:4px 0;">${esc(m.summary)}</p>` : ""}
          ${
            m.points && m.points.length
              ? `<ul>${m.points.map(pt => `<li>${esc(pt)}</li>`).join("")}</ul>`
              : ""
          }
        </div>
      `
        )
        .join("")}
    </section>
  `
      : "";

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <title>${esc(d.meta.title)}</title>
  <style>
    @page {
      size: A4;
      margin: 14mm 14mm 16mm 14mm;
    }
    * { box-sizing: border-box; }
    body {
      font-family: "Noto Sans CJK KR", "NanumGothic", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif;
      color: #0f172a;
      font-size: 9.2pt;
      line-height: 1.56;
      letter-spacing: -0.02em;
      word-break: keep-all;
      overflow-wrap: break-word;
      margin: 0;
    }
    .cover-header {
      border-bottom: 3px solid #0f172a;
      padding-bottom: 8px;
      margin-bottom: 10px;
    }
    .cover-badge {
      display: inline-block;
      background: #0f172a;
      color: #f59e0b;
      font-weight: 800;
      font-size: 8.5pt;
      padding: 2px 8px;
      border-radius: 4px;
      margin-bottom: 6px;
    }
    h1 { margin: 0 0 4px; font-size: 17pt; font-weight: 900; letter-spacing: -0.4px; }
    .subtitle { font-size: 9.2pt; color: #475569; margin: 0; }
    .meta-row { margin-top: 5px; font-size: 8.3pt; color: #64748b; }
    .notice {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 4px solid #0284c7;
      padding: 7px 10px;
      font-size: 8.5pt;
      margin-bottom: 12px;
    }
    h2 {
      font-size: 12pt;
      font-weight: 800;
      background: #0f172a;
      color: #ffffff;
      padding: 6px 10px;
      border-radius: 5px;
      margin: 12px 0 8px;
      break-after: avoid;
      page-break-after: avoid;
    }
    h3 {
      font-size: 10.2pt;
      font-weight: 800;
      color: #b45309;
      margin: 9px 0 5px;
      break-after: avoid;
      page-break-after: avoid;
    }
    h4, .sub-head {
      font-size: 9.2pt;
      font-weight: 800;
      color: #0f172a;
      margin: 8px 0 4px;
      break-after: avoid;
      page-break-after: avoid;
    }
    .sub-head {
      border-bottom: 1.5px solid #cbd5e1;
      padding-bottom: 2px;
    }
    .keep-block, .keep-head {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 8px;
      font-size: 8.4pt;
    }
    th, td {
      border: 1px solid #94a3b8;
      padding: 5px 6.5px;
      vertical-align: top;
      text-align: left;
      line-height: 1.48;
      word-break: keep-all;
      overflow-wrap: break-word;
      letter-spacing: -0.02em;
    }
    thead { display: table-header-group; }
    tr { break-inside: avoid; page-break-inside: avoid; }
    th { background: #e2e8f0; font-weight: 800; text-align: center; }
    td.center { text-align: center; }
    .tb-table td.tb-group { background: #cbd5e1; vertical-align: middle; font-weight: 800; }
    .tb-table td.tb-head { background: #f1f5f9; vertical-align: middle; }
    .tb-note { font-size: 7.5pt; color: #475569; font-weight: 400; }
    .box {
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid #d97706;
      background: #fffbeb;
      padding: 6.5px 9px;
      margin-bottom: 7px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .box.blue { border-left-color: #0284c7; background: #f0f9ff; }
    .compact-tbl td, .compact-tbl th { padding: 3px 4.8px; line-height: 1.36; }
    .compact-box { padding: 5px 8px; margin-bottom: 5px; line-height: 1.38; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
    ul { margin: 4px 0 5px; padding-left: 16px; }
    li { margin-bottom: 3.2px; }
    .formula {
      font-family: Consolas, monospace;
      font-weight: 700;
      color: #0369a1;
      background: #e0f2fe;
      padding: 1px 5px;
      border-radius: 3px;
      white-space: normal;
      display: inline-block;
    }
    .qa-item { border-bottom: 1px dashed #cbd5e1; padding: 5px 0; break-inside: avoid; page-break-inside: avoid; }
    .qa-q { font-weight: 800; color: #0f172a; margin-bottom: 2px; }
    .qa-a { font-size: 8.6pt; color: #334155; }
    .muted { color: #64748b; font-size: 8.1pt; }
    .page-break { page-break-before: always; break-before: page; }
  </style>
</head>
<body>
  <div class="cover-header">
    <div class="cover-badge">KNP-SOU · EOD 실기시험 통합 대비 교안</div>
    <h1>${esc(d.meta.title)}</h1>
    <p class="subtitle">${esc(d.meta.subtitle)}</p>
    <div class="meta-row">버전: ${esc(d.meta.version)} · 최종 업데이트: ${esc(d.meta.updatedAt)} · 자동 동기화 산출물 (Web / MD / PDF)</div>
  </div>

  <div class="notice"><strong>안내:</strong> ${esc(d.meta.safetyNote)}</div>

  <section>
    <h2>1. 제1과정 ① 배경지식 (20점)</h2>
    <h3>1-1. 급조폭발물(IED) 정의 및 구성요소 (EDPS+C)</h3>
    <div class="box blue"><strong>표준 정의:</strong> ${esc(d.part1Background.iedDefinition)}</div>
    <div class="grid-2">
      ${d.part1Background.iedComponents
        .map(c => `<div class="box"><strong>${esc(c.name)}</strong><br/>${esc(c.desc)}</div>`)
        .join("")}
    </div>
    ${
      d.part1Background.iedClassifications
        ? `
    <h3>1-1-②. 급조폭발물(IED) 유형별 분류 (운반 · 작동방식 · 연관 위협)</h3>
    <table style="font-size:8.3pt;">
      <thead><tr><th style="width:28%;">유형 (약어 · 한글 · 영문)</th><th>설명 및 대응 포인트 (운반·배치 수단별)</th></tr></thead>
      <tbody>
        ${(d.part1Background.iedClassifications.delivery || [])
          .map(r => `<tr><td class="tb-head"><strong>${esc(r.code)}</strong> · ${esc(r.kor)}<br/><span class="tb-note">${esc(r.eng)}</span></td><td>${esc(r.point)}</td></tr>`)
          .join("")}
      </tbody>
    </table>
    <table style="font-size:8.3pt;">
      <thead><tr><th style="width:28%;">방식 (약어 · 한글 · 영문)</th><th>설명 및 대응 포인트 (작동·기폭 방식별)</th></tr></thead>
      <tbody>
        ${(d.part1Background.iedClassifications.initiation || [])
          .map(r => `<tr><td class="tb-head"><strong>${esc(r.code)}</strong> · ${esc(r.kor)}<br/><span class="tb-note">${esc(r.eng)}</span></td><td>${esc(r.point)}</td></tr>`)
          .join("")}
      </tbody>
    </table>
    <div class="box blue" style="font-size:8.4pt;">
      <strong>실기 구술 연관 위협 개념 (설명 및 대응 포인트):</strong>
      <ul>
        ${(d.part1Background.iedClassifications.related || [])
          .map(r => `<li><strong>${esc(r.code)} (${esc(r.kor)}):</strong> ${esc(r.point)}</li>`)
          .join("")}
      </ul>
    </div>
    `
        : ""
    }
    <div class="page-break"></div>
    <h3>1-2. 국내외 주요 폭발물 사건 사례 핵심 정리 (총 ${d.part1Background.cases.length}건)</h3>
    <div class="sub-head" style="margin-top:4px;">🇰🇷 국내 주요 사건 (${d.part1Background.cases.filter(c => c.region === "국내").length}건)</div>
    <table class="compact-tbl" style="font-size:7.05pt; margin-bottom:5px;">
      <thead><tr><th style="width:21%;">사건명 (연도·지역)</th><th style="width:45%;">개요 · 폭발물 및 작동방식</th><th style="width:34%;">핵심 시사점 · EOD 교훈</th></tr></thead>
      <tbody>
        ${d.part1Background.cases
          .filter(c => c.region === "국내")
          .map((c, i) => `<tr><td class="tb-head"><strong>${i + 1}. ${esc(c.title)}</strong><br/><span class="tb-note" style="font-size:6.8pt;">${esc(c.meta)}</span></td><td>${esc(c.overview)}<br/><span class="tb-note" style="font-size:6.8pt;"><strong>폭발물/작동:</strong> ${esc(c.explosive)} · ${esc(c.initiation)}</span></td><td>${esc(c.lessons)}</td></tr>`)
          .join("")}
      </tbody>
    </table>
    <div class="sub-head" style="margin-top:5px;">🌍 국외 주요 사건 (${d.part1Background.cases.filter(c => c.region !== "국내").length}건)</div>
    <table class="compact-tbl" style="font-size:7.05pt; margin-bottom:0;">
      <thead><tr><th style="width:21%;">사건명 (연도·국가)</th><th style="width:45%;">개요 · 폭발물 및 작동방식</th><th style="width:34%;">핵심 시사점 · EOD 교훈</th></tr></thead>
      <tbody>
        ${d.part1Background.cases
          .filter(c => c.region !== "국내")
          .map((c, i) => `<tr><td class="tb-head"><strong>${i + 1}. ${esc(c.title)}</strong><br/><span class="tb-note" style="font-size:6.8pt;">${esc(c.meta)}</span></td><td>${esc(c.overview)}<br/><span class="tb-note" style="font-size:6.8pt;"><strong>폭발물/작동:</strong> ${esc(c.explosive)} · ${esc(c.initiation)}</span></td><td>${esc(c.lessons)}</td></tr>`)
          .join("")}
      </tbody>
    </table>
  </section>

  <div class="page-break"></div>

  <section>
    <h2>2-1. 제1과정 ②-1 일반화약학 (10점)</h2>
    <h3>2-1-1. 화약의 정의 (화학적 정의 · 법률적 정의)</h3>
    <div class="box blue"><strong>[화학적 정의]</strong> ${esc(d.part1Explosives.chemicalDefinition || "")}</div>
    ${renderSpeedTableHtml()}
    <div style="margin-top:6px; margin-bottom:4px; font-weight:800; font-size:9pt;">■ 법률적 정의</div>
    ${renderLegalDefTableHtml()}
    <div class="box" style="margin-top:4px; font-size:8.2pt;"><strong>📘 「발파 표준안전 작업지침」(제2조) 보충 정의:</strong> 화약(추진적 폭발 용도) · 폭약(파괴적 폭발 용도) · <strong>화공품</strong>(화약 및 폭약을 사용 목적에 맞도록 섬유나 플라스틱으로 피복하거나, 통이나 관에 채우는 방법 등으로 가공한 공작물)</div>

    <h3>2-1-2. 화약의 분류 (성능 · 조성 · 용도)</h3>
    <div style="margin-bottom:4px; font-weight:800; font-size:9pt;">1) 성능에 의한 분류</div>
    ${renderPerformanceClassTableHtml()}

    <div class="page-break"></div>
    <div style="margin-bottom:4px; font-weight:800; font-size:9pt;">2) 조성에 의한 분류</div>
    ${renderCompositionClassTableHtml()}

    <div style="margin-top:10px; margin-bottom:4px; font-weight:800; font-size:9pt;">3) 용도에 의한 분류</div>
    ${renderUsageClassTableHtml()}

    ${
      d.part1Explosives.explosiveSpecs && d.part1Explosives.explosiveSpecs.length > 0
        ? `
    <div class="page-break"></div>
    <h3>2-2(부록). 주요 화약·폭약 핵심 물성 및 특성 비교표 (주성분·분자식·형상 · 폭속·RE·발화/융점·연기 · 용도·특성)</h3>
    <table class="compact-tbl" style="font-size:7.65pt;">
      <thead>
        <tr>
          <th style="width:23%;">명칭 · 주성분/분자식 · 형상</th>
          <th style="width:26%;">폭속 · 위력계수(RE) · 발화/응고 · 연기</th>
          <th style="width:51%;">🎯 주요 용도 및 특성 (흡습성·내수성·감도·취급 특성)</th>
        </tr>
      </thead>
      <tbody>
        ${d.part1Explosives.explosiveSpecs
          .map(
            sp => `
          <tr>
            <td class="tb-head" style="line-height:1.44;"><strong>${esc(sp.name)}</strong><br/><span class="formula" style="font-size:6.9pt; margin-top:2px;">${esc(sp.formula)}</span><br/><span class="tb-note" style="font-size:7.1pt;"><strong>형상:</strong> ${esc(sp.form)}</span></td>
            <td style="line-height:1.44;"><strong>폭속:</strong> ${esc(sp.vod)}${sp.re ? `<br/><strong style="color:#b45309;">RE(TNT=1):</strong> ${esc(sp.re)}` : ""}<br/><strong>발화/응고:</strong> ${esc(sp.ignition)} · ${esc(sp.freezing)}<br/><strong>폭발 연기:</strong> ${esc(sp.smoke || "-")}</td>
            <td style="line-height:1.44;">${sp.usage ? `<div style="background:#e0f2fe; border-left:2.5px solid #0284c7; padding:2px 5px; margin-bottom:2.5px; font-weight:800; color:#0369a1;">🎯 용도: ${esc(sp.usage)}</div>` : ""}<ul style="margin:0; padding-left:13px;">${(sp.traits || []).map(tr => `<li style="margin-bottom:1.5px;">${esc(tr)}</li>`).join("")}</ul></td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
    `
        : ""
    }

    <div class="page-break"></div>
    <h3>2-1-3. 폭발의 기본원리, 효과 및 안전절차</h3>
    ${
      d.part1Explosives.explosionPrinciples
        ? `
    <div class="grid-2">
      <div class="box blue">
        <strong>1단계 · 폭발의 기본 원리 (구술 핵심)</strong><br/>
        <strong>🗣️</strong> ${esc(d.part1Explosives.explosionPrinciples.concept)}
        ${d.part1Explosives.explosionPrinciples.moelExplosionDef ? `<div style="margin-top:4px; font-size:8.2pt; color:#0369a1;"><strong>📘 발파 표준안전 작업지침 정의:</strong> ${esc(d.part1Explosives.explosionPrinciples.moelExplosionDef)}</div>` : ""}
        ${
          d.part1Explosives.explosionPrinciples.fourSteps
            ? `<ul>${d.part1Explosives.explosionPrinciples.fourSteps.map(st => `<li>${esc(st)}</li>`).join("")}</ul>`
            : ""
        }
      </div>
      <div class="box">
        <strong>2단계 · 화학적 폭발의 3대 성립 조건</strong>
        <ul>
          ${d.part1Explosives.explosionPrinciples.threeConditions.map(c => `<li>${esc(c)}</li>`).join("")}
          <li><strong>${esc(d.part1Explosives.explosionPrinciples.oxygenNote)}</strong></li>
        </ul>
      </div>
    </div>
    <div style="margin:6px 0 4px; font-weight:800; font-size:8.8pt;">3단계 · 반응 전파 원리 (연소 → 폭연 → 폭굉)</div>
    `
        : ""
    }
    <table>
      <thead>
        <tr><th style="width:18%;">구분</th><th style="width:22%;">반응 전파 속도</th><th style="width:22%;">전달 메커니즘</th><th>주요 특징</th></tr>
      </thead>
      <tbody>
        ${d.part1Explosives.combustionCompare
          .map(
            r => `
          <tr>
            <td class="center"><strong>${esc(r.type)}</strong></td>
            <td class="center">${esc(r.speed)}</td>
            <td class="center">${esc(r.mechanism)}</td>
            <td>${esc(r.feature)}</td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
    <div class="box">
      <strong>폭발의 물리적 효과</strong>
      <ul>${d.part1Explosives.effects.map(e => `<li>${esc(e)}</li>`).join("")}</ul>
    </div>
    <div class="box blue">
      <strong>EOD 현장 폭발물 대응 안전절차 (폭발 효과로부터 보호)</strong>
      <ul>
        ${(d.part1Explosives.safetyProcedures || []).map(s => `<li>${esc(s)}</li>`).join("")}
      </ul>
    </div>
    ${
      d.part1Explosives.explosionEffectsDetail
        ? (() => {
            const eed = d.part1Explosives.explosionEffectsDetail;
            return `
    <div class="keep-head">
      <div class="sub-head" style="margin-top:4px;">■ 폭발의 3대 효과 상세 (${esc(eed.source)})</div>
      ${(eed.threeEffects || []).slice(0, 1).map(ef => `
      <div class="${ef.accent === "blue" ? "box blue compact-box" : "box compact-box"}" style="font-size:7.45pt;">
        <strong>${esc(ef.title)}</strong>
        <ul style="margin:2px 0;">${(ef.points || []).map(p => `<li style="margin-bottom:1.2px;">${esc(p)}</li>`).join("")}</ul>
      </div>`).join("")}
    </div>
    ${(eed.threeEffects || []).slice(1)
      .map(
        ef => `
    <div class="${ef.accent === "blue" ? "box blue compact-box" : "box compact-box"}" style="font-size:7.45pt;">
      <strong>${esc(ef.title)}</strong>
      <ul style="margin:2px 0;">${(ef.points || []).map(p => `<li style="margin-bottom:1.2px;">${esc(p)}</li>`).join("")}</ul>
    </div>`
      )
      .join("")}
    <div class="keep-head">
      <div class="sub-head" style="margin-top:4px;">■ 기상폭발 · 응상폭발 · 분진폭발</div>
      <div class="box blue compact-box" style="font-size:7.4pt;">
        <strong>기상폭발 vs 응상폭발</strong>
        <ul style="margin:2px 0;">
          <li style="margin-bottom:1px;">${esc(eed.phaseExplosions.gasPhase)}</li>
          <li style="margin-bottom:1px;">${esc(eed.phaseExplosions.condensedPhase)}</li>
        </ul>
        <table class="tb-table compact-tbl" style="font-size:7.1pt; margin-top:3px; margin-bottom:0;">
          <thead><tr><th style="width:27%;">비중 구분 (공기=1.0)</th><th>가스 · 유증기 비중</th></tr></thead>
          <tbody>
            ${(eed.phaseExplosions.gasGravityTable || []).map(r => `<tr><td class="tb-head"><strong>${esc(r.group)}</strong></td><td>${esc(r.items)}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>
    <div class="box compact-box" style="font-size:7.4pt;">
      <strong>분진폭발 (연쇄 3단계 · 3대 연소 원리)</strong>
      <ul style="margin:2px 0;">
        <li style="margin-bottom:1px;">${esc(eed.dustExplosion.mechanism)}</li>
        <li style="margin-bottom:1px;">${esc(eed.dustExplosion.chainSteps)}</li>
      </ul>
      <table class="tb-table compact-tbl" style="font-size:7.1pt; margin-top:3px; margin-bottom:0;">
        <thead><tr><th style="width:20%;">연소단계</th><th>내용</th></tr></thead>
        <tbody>
          ${(eed.dustExplosion.combustionTypes || []).map(r => `<tr><td class="tb-head"><strong>${esc(r.stage)}</strong></td><td>${esc(r.desc)}</td></tr>`).join("")}
        </tbody>
      </table>
    </div>`;
          })()
        : ""
    }
    ${
      d.part1Explosives.pyrotechnicsByItem && d.part1Explosives.pyrotechnicsByItem.length
        ? (() => {
            const diagMap = getPyroDiagramMap(true);
            return `
    <div class="page-break"></div>
    <h3>2-1-4. 화공품류(뇌관 · 도폭선 등) 품목별 구조 · 특성 · 성능시험</h3>
    ${d.part1Explosives.pyrotechnicsByItem
      .map(
        item => `
    <div class="keep-block" style="margin-bottom:10px;">
      <div class="sub-head">${esc(item.tabLabel)} — ${esc(item.title)}</div>
      ${item.diagramKey && diagMap[item.diagramKey] ? diagMap[item.diagramKey] : ""}
      <div class="box blue" style="font-size:8.4pt; line-height:1.55;">
        <strong>작동 에너지:</strong> ${esc(item.energy)}<br/>
        <strong>내부 구조:</strong> ${esc(item.structure)}
        <ul style="margin-top:4px;">${(item.features || []).map(f => `<li>${esc(f)}</li>`).join("")}</ul>
      </div>
      <table class="tb-table" style="font-size:8.1pt;">
        <thead><tr><th style="width:24%;">전용 성능시험 · 점검</th><th>시험 방법 및 판정 기준</th></tr></thead>
        <tbody>
          ${(item.tests || []).map(t => `<tr><td class="tb-head"><strong>${esc(t.name)}</strong></td><td style="line-height:1.52;">${esc(t.criteria)}</td></tr>`).join("")}
        </tbody>
      </table>
      <div class="box" style="font-size:8.3pt; line-height:1.55;">
        <strong>⚠️ 취급 주의사항:</strong>
        <ul style="margin-top:3px;">${(item.safety || []).map(s => `<li>${esc(s)}</li>`).join("")}</ul>
      </div>
    </div>`
      )
      .join("")}
    `;
          })()
        : ""
    }

    ${
      d.part1Explosives.performanceTestsGuide
        ? (() => {
            const pt = d.part1Explosives.performanceTestsGuide;
            return `
    <div class="page-break"></div>
    <h3>2-1-5. 화약·폭약 공통 6대 성능시험</h3>
    <table class="tb-table" style="font-size:8.6pt;">
      <thead>
        <tr>
          <th style="width:16%;">구분</th>
          <th style="width:22%;">대표 시험법</th>
          <th style="width:36%;">시험 방법 및 측정 지표</th>
          <th>핵심 평가 목적</th>
        </tr>
      </thead>
      <tbody>
        ${pt.explosiveTests
          .map(
            t => `
          <tr>
            <td class="tb-head" style="padding:7px 6px;"><strong>${esc(t.category)}</strong></td>
            <td style="padding:7px 6px; line-height:1.58;"><strong>${esc(t.testName)}</strong></td>
            <td style="padding:7px 6px; line-height:1.58;">${esc(t.methodAndMetric)}</td>
            <td style="padding:7px 6px; line-height:1.58;">${esc(t.keyPoint)}</td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
    `;
          })()
        : ""
    }

  </section>

  <div class="page-break"></div>

  <section>
    <h2>2-2. 제1과정 ②-2 사용·저장·운반·발파·폐기 (10점)</h2>
    <div class="notice" style="margin-bottom:8px;"><strong>📘 안내:</strong> PDF 교안 분량 최적화를 위해 본 단원에는 <strong>총포화약법(사용·저장·운반·발파·폐기 기술기준)</strong>과 <strong>교재 발파 핵심</strong>만 수록했습니다. <strong>「발파 표준안전 작업지침」(고용노동부고시 제2023-34호 제1~35조 · 별표 1~3) 전문 원문</strong>은 웹 학습허브(②-2 탭)에서 열람할 수 있습니다.</div>
    <h3>2-2-1. 화약류 사용·저장·운반 방법 및 발파·폐기 시 기술상의 기준 (「총포·도검·화약류 등의 안전관리에 관한 법률」)</h3>
    ${
      d.part1Explosives.firearmsLaw
        ? (() => {
            const fl = d.part1Explosives.firearmsLaw;
            const renderGroup = (label, arr, cls) => {
              const list = arr || [];
              if (!list.length) return "";
              const renderArt = art => `
      <div class="${cls}">
        <strong>${esc(art.article)}</strong>
        ${art.intro ? `<div class="muted" style="margin:2px 0 4px;">${esc(art.intro)}</div>` : ""}
        <ul style="list-style:none; padding-left:4px;">${(art.clauses || []).map(cl => `<li>${esc(cl)}</li>`).join("")}</ul>
      </div>`;
              return `
      <div class="keep-head">
        <div class="sub-head">${label}</div>
        ${renderArt(list[0])}
      </div>
      ${list.slice(1).map(renderArt).join("")}`;
            };
            return (
              renderGroup("1) 화약류 사용 · 취급", fl.use, "box") +
              renderGroup("2) 화약류 저장", fl.store, "box blue") +
              renderGroup("3) 화약류 운반 · 적재 · 표지", fl.trans, "box") +
              `<div class="page-break"></div>` +
              renderGroup("4) 화약류 발파 · 초유폭약 기술상의 기준", fl.blasting, "box blue") +
              renderGroup("5) 전기발파 · 대발파(300kg↑) 기술상의 기준", fl.elecLarge, "box") +
              renderGroup("6) 불발 조치 · 발파 후 조치 · 화약류 폐기 기술상의 기준", fl.misfireDisposal, "box blue")
            );
          })()
        : ""
    }

    ${
      d.part1Explosives.blastingGuide
        ? (() => {
            const bg = d.part1Explosives.blastingGuide;
            return `
    <div class="page-break"></div>
    <h3>2-2-2. 화약류 발파 방법 교재 핵심 정리 (교재 제2장 p.114~120)</h3>
    <div class="box blue"><strong>★ 표준 발파 순서 (10단계):</strong> ${esc(bg.sequence)}</div>

    <div class="box blue">
      <strong>천공 위치 선정 · 준수사항 &amp; 단위체적당 에너지 공식</strong>
      <ul>
        <li><strong>선정 기준:</strong> ${esc(bg.drilling.position)}</li>
        <li><span class="formula">${esc(bg.drilling.energyFormula)}</span></li>
        ${bg.drilling.rules.map(x => `<li>${esc(x)}</li>`).join("")}
      </ul>
    </div>

    <div class="box">
      <strong>장전·장약 &amp; 폭약 선정 기준</strong>
      <ul>
        ${bg.charging.prepAndCheck.map(x => `<li>${esc(x)}</li>`).join("")}
        ${bg.charging.densityAndSafety.map(x => `<li>${esc(x)}</li>`).join("")}
        <li><strong>폭약 선정:</strong> ${esc(bg.charging.explosiveSelection.join(" · "))}</li>
      </ul>
    </div>
    <div class="box blue">
      <strong>ANFO 장전 안전기준(발파 표준안전 작업지침) &amp; 기폭점 분류</strong>
      <ul>
        ${bg.charging.anfoRules.map(x => `<li>${esc(x)}</li>`).join("")}
        ${bg.charging.initiationTypes.map(x => `<li><strong>${esc(x.type)}:</strong> ${esc(x.desc)}</li>`).join("")}
      </ul>
    </div>

    <div class="box">
      <strong>전색 효과 · 대피장소 3조건</strong>
      <ul>
        ${bg.stemmingAndGuard.stemming.map(x => `<li>${esc(x)}</li>`).join("")}
        <li><strong>대피장소 3조건:</strong> ${esc(bg.stemmingAndGuard.shelterConditions.join(" / "))}</li>
      </ul>
    </div>
    <div class="box blue">
      <strong>경계원 확인사항 · 대발파 사전 검토</strong>
      <ul>
        <li><strong>경계원 4확인:</strong> ${esc(bg.stemmingAndGuard.guardChecks.join(" / "))}</li>
        <li><strong>대발파 사전 검토:</strong> ${esc(bg.stemmingAndGuard.largeBlastReview.join(" / "))}</li>
      </ul>
    </div>

    <div class="page-break"></div>
    <h3>2-2-2(계속). 결선·점화 · 미주전류 · 소요전압 · 발파 확인 및 불발 처리</h3>
    <table class="tb-table" style="font-size:8pt;">
      <thead><tr><th style="width:14%;">구분</th><th style="width:43%;">장점</th><th style="width:43%;">단점</th></tr></thead>
      <tbody>
        ${bg.wiringAndFiring.wiringCompare
          .map(
            w => `
          <tr>
            <td class="center tb-group"><strong>${esc(w.type)}</strong></td>
            <td><ul style="margin:0; padding-left:14px;">${w.pros.map(p => `<li>${esc(p)}</li>`).join("")}</ul></td>
            <td><ul style="margin:0; padding-left:14px;">${w.cons.map(c => `<li>${esc(c)}</li>`).join("")}</ul></td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>

    ${
      bg.wiringAndFiring.resistanceCalc
        ? (() => {
            const rc = bg.wiringAndFiring.resistanceCalc;
            return `
    <div class="box blue">
      <strong>전기뇌관 직렬·병렬 저항 계산 &amp; 각선 길이별 저항</strong>
      <ul>
        <li><span class="formula">${esc(rc.seriesFormula)}</span></li>
        <li><span class="formula">${esc(rc.parallelFormula)}</span></li>
        ${rc.basicRules.map(x => `<li>${esc(x)}</li>`).join("")}
        <li><strong>각선 길이별 저항:</strong> ${esc(rc.wireLengthRef.join(" / "))}</li>
      </ul>
    </div>
    <div class="box">
      <strong>도폭선 5대 용도 · PS/SB 공법 · 분기 안전 원리</strong>
      <ul>
        ${rc.detCordUses.map(x => `<li>${esc(x)}</li>`).join("")}
      </ul>
    </div>`;
          })()
        : ""
    }

    <div class="box">
      <strong>전기발파 안전 · 미주전류 · 소요전압 공식</strong>
      <ul>
        <li><strong>미주전류 기준:</strong> ${esc(bg.wiringAndFiring.strayCurrent)}</li>
        <li><strong>위험 환경:</strong> ${esc(bg.wiringAndFiring.dangerEnv.join(" / "))}</li>
        ${bg.wiringAndFiring.postElectricBlast.map(x => `<li>${esc(x)}</li>`).join("")}
        ${bg.wiringAndFiring.voltageFormulas.map(v => `<li><strong>${esc(v.type)}:</strong> <span class="formula">${esc(v.formula)}</span></li>`).join("")}
        <li class="muted">${esc(bg.wiringAndFiring.voltageLegend)}</li>
      </ul>
    </div>
    <div class="box blue">
      <strong>비전기식 뇌관 · 발파모선 · 전자뇌관</strong>
      <ul>
        ${bg.wiringAndFiring.nonElectric.map(x => `<li>${esc(x)}</li>`).join("")}
        <li><strong>모선 배선:</strong> ${esc(bg.wiringAndFiring.leadWireRules.join(" / "))}</li>
        <li><strong>전자뇌관:</strong> ${esc(bg.wiringAndFiring.electronicDetonator.join(" / "))}</li>
      </ul>
    </div>

    <div class="box">
      <strong>발파 확인 — 불발·잔류약·불폭 원인</strong>
      <ul>
        <li><strong>불발 원인:</strong> ${esc(bg.checkAndMisfire.misfireCauses.join(" / "))}</li>
        ${bg.checkAndMisfire.residualCauses.map(x => `<li>${esc(x)}</li>`).join("")}
        <li><strong>여기저기 불폭 원인:</strong> ${esc(bg.checkAndMisfire.scatteredMisfireCauses.join(" / "))}</li>
        <li><strong>직렬 결선 불발 원인:</strong> ${esc(bg.checkAndMisfire.seriesMisfireCauses.join(" / "))}</li>
      </ul>
    </div>
    <div class="box blue">
      <strong>불발 시 처리 방법 4가지 (총포화약법·교재)</strong>
      <ul>
        ${bg.checkAndMisfire.misfireHandling.map(x => `<li>${esc(x)}</li>`).join("")}
      </ul>
    </div>
    `;
          })()
        : ""
    }
  </section>

  <div class="page-break"></div>

  <section>
    <h2>3. 제1과정 ③ 회로 이론 (10점)</h2>
    ${
      d.part1Circuit.basics
        ? (() => {
            const cb = d.part1Circuit.basics;
            return `
    <h3>3-1. 전기전자 기초 개념 (구술 15초 컷 · EOD 실무 심화)</h3>
    <div class="box blue" style="font-size:8.2pt;"><strong>🗣️ 구술 모범 답안 (전류·전압·저항 → 옴의 법칙 I=V/R):</strong> ${esc(cb.oralScript)}</div>
    <table class="tb-table" style="font-size:7.6pt;">
      <thead><tr><th style="width:15%;">항목</th><th style="width:14%;">기호 / 단위</th><th style="width:36%;">감독관용 1문장 구술 답변</th><th>EOD 가산 포인트</th></tr></thead>
      <tbody>
        ${(cb.threeElements || []).map(e => `<tr><td class="tb-head"><strong>${esc(e.name)}</strong></td><td class="center"><span class="formula">${esc(e.sym)}</span></td><td>${esc(e.oral)}</td><td>${esc(e.eod)}</td></tr>`).join("")}
      </tbody>
    </table>
    <div class="box" style="font-size:8.1pt;">
      <strong>전력 · 직류(DC)/교류(AC) · 꼬리질문 대비</strong>
      <ul>
        ${(cb.followUpBasics || []).map(x => `<li>${esc(x)}</li>`).join("")}
        ${(cb.powerAndAcDc || []).map(x => `<li>${esc(x)}</li>`).join("")}
      </ul>
    </div>
    <div class="box blue" style="font-size:8.1pt;">
      <strong>도체·부도체·반도체 &amp; 단선·단락·접지 (EOD 3대 용어)</strong>
      <ul>
        ${(cb.materialsAndStates || []).map(x => `<li>${esc(x)}</li>`).join("")}
      </ul>
      <table class="tb-table" style="font-size:7.6pt; margin-top:4px; margin-bottom:0;">
        <thead><tr><th style="width:16%;">구분</th><th style="width:42%;">직렬 연결</th><th style="width:42%;">병렬 연결</th></tr></thead>
        <tbody>
          ${(cb.seriesParallel || []).map(r => `<tr><td class="center tb-head"><strong>${esc(r.item)}</strong></td><td>${esc(r.series)}</td><td>${esc(r.parallel)}</td></tr>`).join("")}
        </tbody>
      </table>
    </div>
    ${(cb.eodDeepDives || []).map(dd => `<div class="box" style="font-size:8pt;"><strong>💡 ${esc(dd.title)}</strong><ul>${(dd.points || []).map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>`).join("")}
    `;
          })()
        : ""
    }
    <div class="keep-head">
      <h3>3-2. 전기전자 기본 법칙 (핵심 7대 법칙)</h3>
      <table class="tb-table" style="font-size:8.4pt;">
        <thead>
          <tr><th style="width:31%;">법칙 및 공식</th><th style="width:69%;">구술 핵심 설명 및 EOD 현장 연결</th></tr>
        </thead>
        <tbody>
          ${d.part1Circuit.laws
            .map(l => {
              const formatted = esc(l.desc)
                .replace(/(\[EOD[^\]]*\])/g, '<br/><strong style="color:#0369a1;">💡 $1</strong>')
                .replace(/(※)/g, '<br/><strong style="color:#b45309;">$1</strong>');
              return `
            <tr>
              <td class="tb-head" style="padding:6px 6px;"><strong>${esc(l.name)}</strong><br/><span class="formula" style="font-size:7.5pt; margin-top:3px;">${esc(l.formula)}</span></td>
              <td style="padding:6px 7px; line-height:1.58;">${formatted}</td>
            </tr>`;
            })
            .join("")}
        </tbody>
      </table>
    </div>

    <div class="page-break"></div>
    <h3>3-3. 일반 전자 회로 구성요소 (스위치 · 정류소자 · 트랜지스터 · 모스펫 · 릴레이)</h3>
    ${
      d.part1Circuit.componentGuide
        ? (() => {
            const cg = d.part1Circuit.componentGuide;
            return `
    <div class="box blue compact-box" style="font-size:7.9pt;"><strong>🗣️ 구성요소 전체 요약:</strong> ${esc(cg.oralOverview)}</div>
    <div class="keep-block">
      <div class="sub-head" style="margin-top:4px;">1) 수동소자 3대장 (저항 · 콘덴서 · 코일) 및 4색띠 판독</div>
      <table class="tb-table compact-tbl" style="font-size:7.6pt;">
        <thead><tr><th style="width:21%;">소자 (기호 · 단위)</th><th style="width:44%;">구술 1문장 정의 · 연결법</th><th style="width:35%;">극성 · 실물 구분 &amp; EOD 포인트</th></tr></thead>
        <tbody>
          ${(cg.passive || []).map(p => `<tr><td class="tb-head"><strong>${esc(p.name)}</strong><br/><span class="formula" style="font-size:7pt; margin-top:2px;">${esc(p.sym)}</span></td><td>${esc(p.oral)}${p.conn ? `<div style="margin-top:2px; color:#15803d; font-size:7.2pt;"><strong>🔌 연결법:</strong> ${esc(p.conn)}</div>` : ""}</td><td>${esc(p.detail)}</td></tr>`).join("")}
        </tbody>
      </table>
      <div class="box compact-box" style="font-size:7.7pt; margin-bottom:6px;">
        <strong>🎨 4색띠 저항 판독:</strong> ${esc(cg.resistorColorTip)}
        ${renderResistorColorLegendHtml(true)}
        ${renderResistorExamplePdfHtml()}
      </div>
    </div>

    <div class="keep-head">
      <div class="sub-head" style="margin-top:4px;">2) 반도체 · 정류소자 · 트랜지스터(BJT) · 모스펫(MOSFET) · SCR</div>
      ${renderSemiSymbolsStripHtml(true)}
    </div>
    <table class="tb-table compact-tbl" style="font-size:7.4pt;">
      <thead><tr><th style="width:23%;">소자 · 단자/극성</th><th style="width:41%;">구술 1문장 정의 · 연결법</th><th style="width:36%;">주요 역할 · 실물 구분 포인트</th></tr></thead>
      <tbody>
        ${(cg.semiconductors || []).map(s => `<tr><td class="tb-head"><strong>${esc(s.name)}</strong><br/><span class="tb-note" style="font-size:7pt;">${esc(s.pins)}</span></td><td>${esc(s.oral)}${s.conn ? `<div style="margin-top:2px; color:#15803d; font-size:7.1pt;"><strong>🔌 연결법:</strong> ${esc(s.conn)}</div>` : ""}</td><td>${esc(s.roles)}<div style="margin-top:2px; color:#334155;"><strong>※ 구분/핵심:</strong> ${esc(s.check)}</div></td></tr>`).join("")}
      </tbody>
    </table>

    <div class="keep-head">
      <div class="sub-head" style="margin-top:4px;">3) 릴레이(COM / NO / NC) · 각종 스위치 · 전자 센서 · 타이머 IC</div>
      ${renderRelayDiagramHtml(true)}
    </div>
    <div class="box blue compact-box" style="font-size:7.3pt; margin-bottom:4px;">
      <strong>⚡ 접점 기본 용어 (COM / NO / NC):</strong>
      <ul style="margin:1.5px 0;">${(cg.switchContacts || []).map(sc => `<li style="margin-bottom:0.8px;"><strong>${esc(sc.term)}:</strong> ${esc(sc.desc)}</li>`).join("")}</ul>
    </div>
    <table class="tb-table compact-tbl" style="font-size:7.25pt; margin-bottom:4px;">
      <thead><tr><th style="width:27%;">구분 · 주요 소자 종류</th><th style="width:73%;">작동 원리 · 연결법</th></tr></thead>
      <tbody>
        ${(cg.switchesAndSensors || []).map(sw => `<tr><td class="tb-head"><strong>${esc(sw.category)}</strong><br/><span class="tb-note" style="font-size:6.8pt;">${esc(sw.types)}</span></td><td>${esc(sw.principle)}${sw.conn ? `<div style="margin-top:1.5px; color:#15803d; font-size:7pt;"><strong>🔌 연결법:</strong> ${esc(sw.conn)}</div>` : ""}</td></tr>`).join("")}
      </tbody>
    </table>
    <div class="box compact-box" style="font-size:7.25pt; margin-bottom:0;">
      <strong>💡 EOD 현장 실물 · X-ray 식별 포인트</strong>
      <ul style="margin:1.5px 0;">${(cg.eodIdentificationTips || []).map(t => `<li style="margin-bottom:0.8px;">${esc(t)}</li>`).join("")}</ul>
    </div>`;
          })()
        : `<div class="grid-2">${d.part1Circuit.components.map(comp => `<div class="box blue"><strong>${esc(comp.title)}</strong><ul>${comp.items.map(it => `<li>${esc(it)}</li>`).join("")}</ul></div>`).join("")}</div>`
    }
  </section>

  <div class="page-break"></div>

  <section>
    <h2>4. 제2과정 실습·구술 (발파 절차 · 전폭약포/안전수칙 · 급조폭발물 처리 방법)</h2>
    <div class="box">
      <strong>4-1. 발파 절차 (구술 요약)</strong>
      ${
        d.part2Practical.blastingProcedure
          ? `<p style="margin:3px 0 5px; font-size:8pt; color:#0369a1;"><strong>전체 순서:</strong> ${esc(d.part2Practical.blastingProcedure.summaryOrder)}</p>
             <ul style="font-size:7.9pt;">${(d.part2Practical.blastingProcedure.steps || []).map(s => `<li><strong>${esc(s.step)}:</strong> ${esc(s.text)}</li>`).join("")}</ul>`
          : ""
      }
    </div>
    <div class="box blue">
      <strong>4-2. 전폭약포 제작 · 도폭선 · 전기뇌관 저항 및 안전수칙</strong>
      ${
        d.part2Practical.primerAndSafetyGuide
          ? [
              d.part2Practical.primerAndSafetyGuide.primerOutline,
              d.part2Practical.primerAndSafetyGuide.detcordOutline,
              d.part2Practical.primerAndSafetyGuide.detonatorResistance,
              d.part2Practical.primerAndSafetyGuide.safetyRules
            ]
              .filter(Boolean)
              .map(sec => `<div style="margin-top:4px; font-size:7.8pt;"><strong>${esc(sec.title)}</strong><ul>${(sec.items || []).map(it => `<li>${esc(it)}</li>`).join("")}</ul></div>`)
              .join("")
          : ""
      }
    </div>
    <div class="keep-head">
      <h3 style="margin:6px 0 4px;">4-3. 급조폭발물(IED) 처리 방법 및 고려사항</h3>
      ${
        d.part2Practical.disposalMethods
          ? `<div class="box blue compact-box" style="font-size:7.45pt;">
              <p style="margin:0 0 3px;">${esc(d.part2Practical.disposalMethods.intro)}</p>
              <ul style="margin:2px 0;">${(d.part2Practical.disposalMethods.methods || []).map(m => `<li style="margin-bottom:2px;"><strong>${esc(m.name)}</strong> — <em>요건:</em> ${esc(m.when)} ${esc(m.desc)}</li>`).join("")}</ul>
              <p style="margin:3px 0 1px;"><strong>[현장 처리 vs 이동 처리 · 핵심 고려사항]</strong></p>
              <ul style="margin:1px 0;">${(d.part2Practical.disposalMethods.considerations || []).map(c => `<li style="margin-bottom:1px;">${esc(c)}</li>`).join("")}</ul>
            </div>`
          : ""
      }
    </div>
    ${
      d.part2Practical.disruptionGuide
        ? (() => {
            const dg = d.part2Practical.disruptionGuide;
            return `
    <div class="keep-head">
      <h3 style="margin:6px 0 4px;">4-4. IED 급조처리 · 물사출분쇄기 해체 분류 및 배치 원리 (교재 p.192–196)</h3>
      ${renderDisruptionDiagramHtml(true)}
    </div>
    <div class="grid-2" style="gap:6px;">
      ${(dg.classification || [])
        .map(cl => `<div class="box blue compact-box" style="font-size:7.35pt;"><strong>${esc(cl.type)}</strong><ul style="margin:2px 0;">${(cl.when || []).map(w => `<li style="margin-bottom:1px;">${esc(w)}</li>`).join("")}</ul></div>`)
        .join("")}
    </div>
    <div class="box compact-box" style="font-size:7.35pt; margin-bottom:0;">
      <strong>다방향성(Omni) · 마하 스템(Mach-Stem) 원리 및 3대 고려사항</strong>
      <ul style="margin:2px 0;">
        ${(dg.omniAndMachStem || []).map(x => `<li style="margin-bottom:1px;">${esc(x)}</li>`).join("")}
        ${(dg.considerations || []).map(x => `<li style="margin-bottom:1px;">${esc(x)}</li>`).join("")}
      </ul>
    </div>`;
          })()
        : ""
    }
  </section>

  <div class="page-break"></div>

  <section>
    <h2>5. 구술 예상문제 핵심 Q&amp;A (시험 직전 회독용)</h2>
    ${d.flashcards
      .map(
        (fc, i) => `
      <div class="qa-item">
        <div class="qa-q">Q${i + 1}. [${esc(fc.cat)}] ${esc(fc.q)}</div>
        <div class="qa-a">A. ${esc(fc.a)}</div>
      </div>
    `
      )
      .join("")}
  </section>

  ${customSection}

  <div class="page-break"></div>

  <section>
    <h2>부록. 폭발물처리요원 실기시험 채점표 (참고용 · 총 100점)</h2>
    <table>
      <thead>
        <tr>
          <th style="width:14%;">과정</th>
          <th style="width:15%;">종목</th>
          <th style="width:10%;">시간</th>
          <th style="width:8%;">배점</th>
          <th>측정내용</th>
        </tr>
      </thead>
      <tbody>
        ${d.scoreItems
          .map(
            it => `
          <tr>
            <td class="center"><strong>${it.part === 1 ? "제1과정<br/>(구술 5분)" : "제2과정<br/>(실습·구술 10분)"}</strong></td>
            <td class="center"><strong>${esc(it.name)}</strong></td>
            <td class="center">${esc(it.time)}</td>
            <td class="center"><strong>${it.max}점</strong></td>
            <td>${esc(it.desc)}</td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
    <table>
      <thead>
        <tr><th>배점 만점</th><th>우수(100%)</th><th>양호(80%)</th><th>보통(60%)</th><th>미흡(40%)</th><th>취약(20%)</th><th>미응답(0%)</th></tr>
      </thead>
      <tbody>
        <tr><td class="center"><strong>20점 만점</strong></td><td class="center">20</td><td class="center">16</td><td class="center">12</td><td class="center">8</td><td class="center">4</td><td class="center">0</td></tr>
        <tr><td class="center"><strong>15점 만점</strong></td><td class="center">15</td><td class="center">12</td><td class="center">9</td><td class="center">6</td><td class="center">3</td><td class="center">0</td></tr>
        <tr><td class="center"><strong>10점 만점</strong></td><td class="center">10</td><td class="center">8</td><td class="center">6</td><td class="center">4</td><td class="center">2</td><td class="center">0</td></tr>
        <tr><td class="center"><strong>5점 만점(참고)</strong></td><td class="center">5</td><td class="center">4</td><td class="center">3</td><td class="center">2</td><td class="center">1</td><td class="center">0</td></tr>
      </tbody>
    </table>
    <div class="box"><strong>※ 불합격 기준:</strong> ${esc(d.meta.passRule)} (외부 전문 심사위원이 등급별 차등 부여)</div>
  </section>
</body>
</html>`;
}

/* ==================== 3. GENERATE INTERACTIVE WEB HTML ==================== */
function buildWebHtml(d) {
  const initialDataJson = JSON.stringify(d).replace(/<\/script>/gi, "<\\/script>");

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#0b1120" />
  <title>${esc(d.meta.title)}</title>
  <link rel="shortcut icon" href="./favicon-32.png?v=3" />
  <link rel="icon" type="image/png" sizes="32x32" href="./favicon-32.png?v=3" />
  <link rel="icon" type="image/png" sizes="192x192" href="./icon-192.png?v=3" />
  <link rel="apple-touch-icon" href="./apple-touch-icon.png?v=3" />
  <link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png?v=3" />
  <link rel="apple-touch-icon-precomposed" href="./apple-touch-icon.png?v=3" />
  <link rel="manifest" href="./manifest.json?v=3" />
  <style>
    :root {
      --bg: #0b1120;
      --bg-elev: #111827;
      --bg-card: #162033;
      --bg-soft: #1e293b;
      --border: #2a3952;
      --text: #e2e8f0;
      --text-muted: #94a3b8;
      --accent: #f59e0b;
      --accent-soft: rgba(245, 158, 11, 0.14);
      --blue: #38bdf8;
      --blue-soft: rgba(56, 189, 248, 0.14);
      --green: #22c55e;
      --green-soft: rgba(34, 197, 94, 0.14);
      --red: #ef4444;
      --red-soft: rgba(239, 68, 68, 0.15);
      --shadow: 0 10px 25px rgba(0, 0, 0, 0.35);
      --radius: 14px;
    }
    body.light-mode {
      --bg: #f1f5f9;
      --bg-elev: #ffffff;
      --bg-card: #ffffff;
      --bg-soft: #e2e8f0;
      --border: #cbd5e1;
      --text: #0f172a;
      --text-muted: #475569;
      --accent: #d97706;
      --accent-soft: rgba(217, 119, 6, 0.12);
      --blue: #0284c7;
      --blue-soft: rgba(2, 132, 199, 0.12);
      --green: #16a34a;
      --green-soft: rgba(22, 163, 74, 0.12);
      --red: #dc2626;
      --red-soft: rgba(220, 38, 38, 0.12);
      --shadow: 0 6px 20px rgba(15, 23, 42, 0.08);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Pretendard", "Malgun Gothic", "Apple SD Gothic Neo", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.62;
      letter-spacing: -0.02em;
      word-break: keep-all;
      overflow-wrap: break-word;
      transition: background 0.2s, color 0.2s;
    }
    header {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(11, 17, 32, 0.94);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
    }
    body.light-mode header { background: rgba(255, 255, 255, 0.95); }
    .header-inner {
      max-width: 1200px;
      margin: 0 auto;
      padding: 12px 16px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand-badge {
      width: 38px; height: 38px; border-radius: 10px;
      background: linear-gradient(135deg, #f59e0b, #b45309);
      color: #0b1120; font-weight: 900; font-size: 14px;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
      flex-shrink: 0;
    }
    .brand h1 { margin: 0; font-size: 16.5px; font-weight: 800; letter-spacing: -0.3px; }
    .brand p { margin: 0; font-size: 11.5px; color: var(--text-muted); }
    .header-controls { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .search-box { position: relative; }
    .search-box input {
      background: var(--bg-soft); border: 1px solid var(--border); color: var(--text);
      padding: 7px 26px 7px 30px; border-radius: 9px; font-size: 13px; width: 205px; outline: none;
    }
    .search-box input:focus { border-color: var(--accent); }
    .search-box::before { content: "🔍"; position: absolute; left: 9px; top: 50%; transform: translateY(-50%); font-size: 11.5px; opacity: 0.7; pointer-events: none; }
    .search-clear-btn {
      display: none; position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
      border: none; background: transparent; color: var(--text-muted); font-size: 12px; font-weight: 800;
      cursor: pointer; padding: 2px 4px; line-height: 1;
    }
    .search-clear-btn.show { display: inline-block; }
    .search-clear-btn:hover { color: var(--accent); }
    .search-results-pop {
      display: none; position: absolute; top: calc(100% + 6px); right: 0;
      width: min(470px, 92vw); max-height: 68vh; overflow-y: auto;
      background: var(--bg-card); border: 1.5px solid var(--accent); border-radius: 12px;
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.55); z-index: 900; padding: 6px;
    }
    .search-results-pop.show { display: block; }
    .sr-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 5px 8px 7px; font-size: 11.5px; color: var(--text-muted);
      border-bottom: 1px solid var(--border); margin-bottom: 4px;
    }
    .sr-item {
      display: block; width: 100%; text-align: left; border: none; background: transparent;
      color: var(--text); padding: 8px 9px; border-radius: 8px; cursor: pointer;
      border-bottom: 1px dashed var(--border); transition: background 0.12s;
    }
    .sr-item:last-child { border-bottom: none; }
    .sr-item:hover { background: var(--bg-soft); }
    .sr-top { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 3px; }
    .sr-loc { font-size: 10.5px; font-weight: 800; padding: 1px 6px; border-radius: 5px; background: var(--blue-soft); color: var(--blue); }
    .sr-loc.exp { background: var(--accent-soft); color: var(--accent); }
    .sr-loc.case { background: var(--green-soft); color: var(--green); }
    .sr-title { font-size: 12.5px; font-weight: 800; color: var(--text); }
    .sr-snip { font-size: 11.5px; color: var(--text-muted); line-height: 1.45; word-break: keep-all; }
    .sr-snip mark { background: var(--accent-soft); color: var(--accent); font-weight: 800; padding: 0 2px; border-radius: 3px; }
    @keyframes jumpFlash {
      0% { box-shadow: 0 0 0 3px var(--accent), 0 0 18px rgba(245,158,11,0.55); }
      100% { box-shadow: 0 0 0 0 rgba(245,158,11,0); }
    }
    .search-jump-flash { animation: jumpFlash 2.2s ease-out; outline: 2px solid var(--accent); border-radius: 8px; }
    @media (max-width: 720px) {
      .search-box input { width: 160px; }
      .search-results-pop { left: 0; right: auto; width: 92vw; }
    }
    .btn {
      border: 1px solid var(--border); background: var(--bg-soft); color: var(--text);
      padding: 7px 11px; border-radius: 9px; font-size: 12.5px; font-weight: 700;
      cursor: pointer; transition: all 0.15s; display: inline-flex; align-items: center; gap: 5px; text-decoration: none;
    }
    .btn:hover { border-color: var(--accent); color: var(--accent); }
    .btn-primary { background: var(--accent); color: #0b1120; border-color: var(--accent); }
    .btn-primary:hover { filter: brightness(1.08); color: #0b1120; }
    .btn-green { background: var(--green-soft); color: var(--green); border-color: rgba(34, 197, 94, 0.4); }
    .btn-danger { background: var(--red-soft); color: var(--red); border-color: rgba(239, 68, 68, 0.35); }
    .btn-sm { padding: 4px 9px; font-size: 11.5px; border-radius: 7px; }
    .nav-wrap {
      max-width: 1200px; margin: 0 auto; padding: 0 16px 10px;
      display: flex; gap: 5px; overflow-x: auto; scrollbar-width: none;
    }
    .nav-wrap::-webkit-scrollbar { display: none; }
    .tab-btn {
      white-space: nowrap; border: 1px solid var(--border); background: transparent; color: var(--text-muted);
      padding: 6px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.15s;
    }
    .tab-btn:hover { color: var(--text); border-color: var(--text-muted); }
    .tab-btn.active { background: var(--accent-soft); color: var(--accent); border-color: var(--accent); }
    main { max-width: 1200px; margin: 18px auto 64px; padding: 0 16px; }
    .tab-panel { display: none; animation: fadeIn 0.2s ease; }
    .tab-panel.active { display: block; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
    .notice {
      background: var(--blue-soft); border: 1px solid rgba(56, 189, 248, 0.35);
      border-radius: var(--radius); padding: 12px 15px; margin-bottom: 16px; font-size: 13px;
      display: flex; gap: 10px; align-items: flex-start;
    }
    .notice.warn { background: var(--accent-soft); border-color: rgba(245, 158, 11, 0.35); }
    .notice.ok { background: var(--green-soft); border-color: rgba(34, 197, 94, 0.4); }
    .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
    .grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
    @media (max-width: 960px) { .grid-3, .grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 720px) {
      .grid-2, .grid-3, .grid-4 { grid-template-columns: 1fr; }
      .search-box input { width: 140px; }
      .brand h1 { font-size: 15px; }
    }
    .card {
      background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius);
      padding: 16px 18px; box-shadow: var(--shadow); margin-bottom: 16px;
    }
    .card h2 { margin: 0 0 10px; font-size: 16.5px; font-weight: 800; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .card h3 { margin: 12px 0 7px; font-size: 14.5px; font-weight: 700; color: var(--accent); }
    .badge { display: inline-flex; align-items: center; padding: 3px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; background: var(--accent-soft); color: var(--accent); }
    .badge.blue { background: var(--blue-soft); color: var(--blue); }
    .badge.green { background: var(--green-soft); color: var(--green); }
    .badge.red { background: var(--red-soft); color: var(--red); }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td {
      border: 1px solid var(--border);
      padding: 9px 10px;
      text-align: left;
      vertical-align: top;
      word-break: keep-all;
      overflow-wrap: break-word;
      letter-spacing: -0.025em;
    }
    th { background: var(--bg-soft); font-weight: 700; white-space: nowrap; }
    td.center, th.center { text-align: center; }
    .tb-table td.tb-group {
      background: rgba(245, 158, 11, 0.12);
      vertical-align: middle;
      font-weight: 800;
      color: var(--accent);
    }
    .tb-table td.tb-head {
      background: var(--bg-soft);
      vertical-align: middle;
    }
    .tb-note { font-size: 11px; color: var(--text-muted); font-weight: 500; }
    /* Interactive Explosive Term & Hover/Touch Popover */
    .exp-term {
      border-bottom: 1.5px dashed var(--accent);
      color: inherit;
      cursor: pointer;
      padding: 0 2px;
      border-radius: 3px;
      transition: background 0.15s, color 0.15s;
      font-weight: 600;
    }
    .exp-term:hover, .exp-term.active-term {
      background: var(--accent-soft);
      color: var(--accent);
    }
    .exp-popover {
      position: fixed;
      z-index: 9999;
      width: min(390px, calc(100vw - 24px));
      background: var(--bg-card);
      border: 1.5px solid var(--accent);
      border-radius: 14px;
      padding: 14px 16px;
      box-shadow: 0 18px 42px rgba(0, 0, 0, 0.55);
      display: none;
      pointer-events: auto;
      animation: popIn 0.14s ease;
    }
    .exp-popover.show { display: block; }
    @keyframes popIn {
      from { opacity: 0; transform: translateY(4px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .exp-pop-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
    }
    .exp-pop-title {
      font-size: 15.5px;
      font-weight: 900;
      color: var(--accent);
      line-height: 1.25;
    }
    .exp-pop-formula {
      display: inline-block;
      margin-top: 4px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 12.5px;
      font-weight: 800;
      color: var(--blue);
      background: var(--blue-soft);
      border: 1px solid rgba(56, 189, 248, 0.35);
      padding: 2px 8px;
      border-radius: 6px;
      word-break: break-all;
    }
    .exp-pop-close {
      border: 1px solid var(--border);
      background: var(--bg-soft);
      color: var(--text-muted);
      width: 24px;
      height: 24px;
      border-radius: 7px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .exp-pop-close:hover { color: var(--accent); border-color: var(--accent); }
    .exp-spec-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      margin: 9px 0;
    }
    .exp-spec-cell {
      background: var(--bg-soft);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 6px 8px;
      font-size: 12px;
    }
    .exp-spec-lbl {
      display: block;
      font-size: 10.5px;
      font-weight: 800;
      color: var(--text-muted);
      margin-bottom: 2px;
    }
    .exp-spec-val {
      font-weight: 700;
      color: var(--text);
      line-height: 1.35;
    }
    .exp-traits-box {
      background: var(--bg-elev);
      border-left: 3px solid var(--green);
      border-radius: 7px;
      padding: 7px 10px;
      font-size: 12px;
    }
    .exp-traits-box strong {
      display: block;
      color: var(--green);
      font-size: 11.5px;
      margin-bottom: 4px;
    }
    .exp-traits-box ul {
      margin: 0;
      padding-left: 16px;
    }
    .exp-traits-box li {
      margin-bottom: 3px;
      line-height: 1.45;
    }
    ul.clean { padding-left: 18px; margin: 5px 0; }
    ul.clean li { margin-bottom: 5px; }
    .law-box { background: var(--bg-soft); border-left: 4px solid var(--accent); border-radius: 8px; padding: 11px 13px; margin: 9px 0; }
    .formula-pill { display: inline-block; font-family: ui-monospace, Consolas, monospace; background: var(--bg-soft); border: 1px solid var(--border); padding: 2px 7px; border-radius: 6px; color: var(--blue); font-weight: 700; }
    .check-item { display: flex; align-items: flex-start; gap: 10px; padding: 9px 11px; border: 1px solid var(--border); border-radius: 10px; margin-bottom: 7px; background: var(--bg-elev); cursor: pointer; }
    .check-item input[type="checkbox"] { width: 17px; height: 17px; margin-top: 2px; accent-color: var(--accent); cursor: pointer; }
    .check-item.done { opacity: 0.65; border-color: rgba(34, 197, 94, 0.4); }
    .check-item.done .check-text { text-decoration: line-through; }
    .fc-container { background: var(--bg-soft); border: 2px solid var(--border); border-radius: 14px; padding: 22px 20px; min-height: 200px; display: flex; flex-direction: column; justify-content: space-between; cursor: pointer; transition: border-color 0.2s; }
    .fc-container:hover { border-color: var(--accent); }
    .fc-q { font-size: 17.5px; font-weight: 800; margin: 10px 0; }
    .fc-a { margin-top: 12px; padding-top: 12px; border-top: 1px dashed var(--border); font-size: 14px; color: var(--text); display: none; }
    .fc-container.revealed .fc-a { display: block; }
    input[type="number"], input[type="text"], input[type="password"], select, textarea {
      background: var(--bg-elev); border: 1px solid var(--border); color: var(--text);
      padding: 8px 10px; border-radius: 8px; font-size: 13.5px; font-family: inherit; width: 100%;
    }
    textarea { resize: vertical; min-height: 82px; }
    label.field-label { display: block; font-size: 12px; font-weight: 700; color: var(--text-muted); margin-bottom: 4px; }
    .note-item { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 11px; padding: 12px 14px; margin-bottom: 9px; }
    .note-header { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 5px; flex-wrap: wrap; }
    .note-body { white-space: pre-wrap; font-size: 13px; }
    .search-match { outline: 2px solid var(--accent); box-shadow: 0 0 0 4px var(--accent-soft); }
    .progress-track { height: 9px; background: var(--bg-soft); border-radius: 999px; overflow: hidden; margin-top: 6px; }
    .progress-fill { height: 100%; background: linear-gradient(90deg, var(--accent), var(--green)); width: 0%; transition: width 0.25s; }
    .sub-tabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px; }
    .sub-tab { border: 1px solid var(--border); background: var(--bg-elev); color: var(--text-muted); padding: 7px 13px; border-radius: 9px; font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.15s; }
    .sub-tab:hover { color: var(--text); border-color: var(--text-muted); }
    .sub-tab.active { background: var(--accent-soft); color: var(--accent); border-color: var(--accent); }
    .case-card {
      border: 1px solid var(--border);
      background: var(--bg-elev);
      border-radius: 11px;
      margin-bottom: 8px;
      overflow: hidden;
      transition: border-color 0.15s;
    }
    .case-card.open { border-color: var(--accent); }
    .case-summary {
      padding: 11px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      cursor: pointer;
      user-select: none;
    }
    .case-summary:hover { background: var(--bg-soft); }
    .case-title-wrap { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .case-num {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 24px; height: 24px; border-radius: 6px;
      background: var(--bg-soft); color: var(--accent); font-size: 11.5px; font-weight: 800;
    }
    .case-arrow { font-size: 12px; color: var(--text-muted); transition: transform 0.15s; flex-shrink: 0; }
    .case-card.open .case-arrow { transform: rotate(180deg); color: var(--accent); }
    .case-body {
      display: none;
      padding: 0 14px 13px 14px;
      border-top: 1px dashed var(--border);
      font-size: 13px;
    }
    .case-card.open .case-body { display: block; }
    .case-row { margin-top: 7px; }
    .case-row strong { color: var(--blue); font-size: 12.5px; }
    .case-row.exp strong { color: var(--accent); }
    .case-row.dmg strong { color: var(--red); }
    .case-row.lesson strong { color: var(--green); }
    .case-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 9px; }
    .case-chip {
      font-size: 11.5px; font-weight: 700; padding: 3px 8px; border-radius: 7px;
      background: var(--bg-soft); border: 1px solid var(--border); color: var(--text);
    }
    .case-chip.amber { background: var(--accent-soft); border-color: rgba(245,158,11,0.35); color: var(--accent); }
    .case-chip.blue { background: var(--blue-soft); border-color: rgba(56,189,248,0.35); color: var(--blue); }
    .qa-list-item {
      border: 1px solid var(--border);
      background: var(--bg-elev);
      border-radius: 10px;
      padding: 11px 14px;
      margin-bottom: 8px;
    }
    .qa-list-q { font-weight: 800; font-size: 13.5px; margin-bottom: 4px; }
    .qa-list-a { font-size: 13px; color: var(--text-muted); }
    .sync-status { font-size: 12.5px; font-weight: 700; padding: 8px 12px; border-radius: 9px; margin-top: 10px; display: none; }
    .sync-status.show { display: block; }
    .sync-status.ok { background: var(--green-soft); color: var(--green); border: 1px solid rgba(34, 197, 94, 0.35); }
    .sync-status.err { background: var(--red-soft); color: var(--red); border: 1px solid rgba(239, 68, 68, 0.35); }
    .sync-status.info { background: var(--blue-soft); color: var(--blue); border: 1px solid rgba(56, 189, 248, 0.35); }
    @media print {
      header, .no-print { display: none !important; }
      body { background: #fff !important; color: #000 !important; }
      .tab-panel { display: block !important; page-break-after: always; }
      .card { box-shadow: none !important; border: 1px solid #999 !important; break-inside: avoid; }
    }
  </style>
</head>
<body>
  <header>
    <div class="header-inner">
      <div class="brand">
        <img src="./icon-192.png?v=3" alt="Med-Eng EOD 10E" style="width:44px; height:44px; border-radius:10px; object-fit:cover; box-shadow:0 2px 10px rgba(245,158,11,0.28); flex-shrink:0;" />
        <div>
          <h1>경찰특공대 EOD 실기시험 대비 노트</h1>
          <p id="metaSubtext">${esc(d.meta.subtitle)} · 업데이트 ${esc(d.meta.updatedAt)}</p>
        </div>
      </div>
      <div class="header-controls">
        <div class="search-box">
          <input type="text" id="globalSearch" placeholder="전체 검색 (폭굉, 200km, TATP...)" autocomplete="off" />
          <button type="button" id="searchClearBtn" class="search-clear-btn" onclick="clearGlobalSearch()" title="검색 지우기">✕</button>
          <div id="searchResultsPop" class="search-results-pop" role="listbox"></div>
        </div>
        <button class="btn btn-primary" onclick="openTab('sync-tab')">📓 노트</button>
        <a class="btn" href="./EOD_실기시험_대비정리.pdf" target="_blank" title="PDF 교안 열기">📄 PDF</a>
        <button class="btn" id="themeToggle" title="라이트/다크 전환">🌓</button>
      </div>
    </div>
    <nav class="nav-wrap" id="tabNav">
      <button class="tab-btn active" data-tab="part1-bg">🌐 ① 배경지식</button>
      <button class="tab-btn" data-tab="part1-exp">🧪 ②-1 일반화약학</button>
      <button class="tab-btn" data-tab="part1-blast">⚖️ ②-2 사용·저장·운반·발파·폐기</button>
      <button class="tab-btn" data-tab="part1-cir">⚡ ③ 회로이론</button>
      <button class="tab-btn" data-tab="part2-prac">🛡️ 2과정 실습·구술</button>
      <button class="tab-btn" data-tab="sync-tab">📓 노트</button>
      <button class="tab-btn" data-tab="qa-tab">🧠 Q&amp;A</button>
      <button class="tab-btn" data-tab="score-ref">📋 채점표</button>
    </nav>
  </header>

  <main>
    <!-- TAB 1: PART 1 BACKGROUND (DEFAULT) -->
    <section id="part1-bg" class="tab-panel active">
      <div class="sub-tabs" id="bgSectionTabs" style="margin-bottom:14px;">
        <button class="sub-tab active" data-bgview="ied" onclick="setBgView('ied')">💣 1) 급조폭발물(IED) 정의 · 구성요소 · 분류</button>
        <button class="sub-tab" data-bgview="cases" onclick="setBgView('cases')">📰 2) 국내외 폭발물 사건 사례 (<span id="cntCasesTab">0</span>건)</button>
        <button class="sub-tab" data-bgview="all" onclick="setBgView('all')">📋 모두 보기</button>
      </div>

      <div id="bgView-ied">
        <div class="card searchable">
          <h2>
            <span>🌐 1-1. 급조폭발물(IED) 정의 및 구성요소 (EDPS+C)</span>
            <span class="badge">배점 20점</span>
          </h2>
          <div class="law-box" id="iedDefBox"></div>
          <div class="grid-3" id="iedCompGrid"></div>
        </div>
        <div class="card searchable">
          <h2>
            <span>📋 1-1-②. 급조폭발물(IED) 유형별 분류</span>
            <span class="badge blue">운반수단 · 작동방식 · 연관 위협</span>
          </h2>
          <div id="iedClassContainer"></div>
        </div>
      </div>

      <div id="bgView-cases" style="display:none;">
        <div class="card searchable">
          <h2>
            <span>📰 1-2. 국내외 주요 폭발물 사건 사례</span>
            <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
              <button class="btn btn-sm" onclick="toggleAllCases(true)">모두 펼치기</button>
              <button class="btn btn-sm" onclick="toggleAllCases(false)">모두 접기</button>
              <button class="btn btn-sm btn-primary" onclick="openEditorForm('case')">+ 사례 추가</button>
            </div>
          </h2>
          <div class="sub-tabs" id="caseFilterTabs">
            <button class="sub-tab active" data-region="국내" onclick="setCaseFilter('국내')">🇰🇷 국내 사례 (<span id="cntKr">0</span>)</button>
            <button class="sub-tab" data-region="국외" onclick="setCaseFilter('국외')">🌍 국외 사례 (<span id="cntAbroad">0</span>)</button>
            <button class="sub-tab" data-region="전체" onclick="setCaseFilter('전체')">📋 전체 보기 (<span id="cntAll">0</span>)</button>
          </div>
          <div style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">
            💡 국내/국외 버튼을 눌러 분류별로 확인하고, 각 사건을 클릭하면 채점표 기준(<strong>사용 폭약 · 특성 · 기폭방식 · 피해 · 시사점</strong>)이 펼쳐집니다.
          </div>
          <div id="casesListContainer"></div>
        </div>
      </div>
    </section>

    <!-- TAB 2: PART 1 EXPLOSIVES & LAW -->
    <section id="part1-exp" class="tab-panel">
      <div class="notice">
        <span>✨</span>
        <div>
          <strong>화약·폭약 물성 보기:</strong> 아래 표에서 <span class="exp-term" style="pointer-events:none;">점선 밑줄</span>이 표시된 화약·폭약 이름을 <strong>클릭(모바일: 터치)</strong>하면 <strong>한글 주성분·분자식 · 주요 용도 · 형상 · 폭속 · 위력계수(RE, TNT=1.00) · 발화점 · 응고/융점 · 폭발 연기 색 · 주요 특성</strong>이 표시됩니다.
        </div>
      </div>

      <!-- 2-1. 화약의 정의 -->
      <div class="card searchable">
        <h2><span>📘 2-1. 화약의 정의 (화학적 정의 · 법률적 정의)</span><span class="badge">교재 p.3 기준</span></h2>
        <h3>1) 화학적 정의</h3>
        <div class="law-box" id="chemDefBox"></div>
        <div class="table-wrap" style="margin-top:8px;">
          ${renderSpeedTableHtml()}
        </div>
        <h3>2) 법률적 정의</h3>
        <div class="table-wrap">
          ${renderLegalDefTableHtml()}
        </div>
        <div class="law-box" style="border-left-color:var(--blue); margin-top:10px; font-size:13px;">
          <strong>📘 「발파 표준안전 작업지침」(제2조) 보충 정의</strong>
          <ul class="clean" style="font-size:12.5px; margin-top:4px;">
            <li><strong>화약:</strong> 추진적 폭발의 용도로 사용하는 것 (총포화약법 제2조제3항제1호)</li>
            <li><strong>폭약:</strong> 파괴적 폭발의 용도로 사용하는 것 (총포화약법 제2조제3항제2호)</li>
            <li><strong>화공품:</strong> 화약 및 폭약을 사용 목적에 맞도록 섬유나 플라스틱으로 피복하거나, 통이나 관에 채우는 방법 등으로 가공한 공작물</li>
          </ul>
        </div>
      </div>

      <!-- 2-2. 화약의 분류 -->
      <div class="card searchable">
        <h2>
          <span>🔬 2-2. 화약의 분류 (성능 · 조성 · 용도)</span>
          <span class="badge blue">교재 p.3~4 표 그대로</span>
        </h2>
        <div class="sub-tabs" id="expClassTabs">
          <button class="sub-tab active" data-expview="perf" onclick="setExpClassView('perf')">1) 성능에 의한 분류</button>
          <button class="sub-tab" data-expview="comp" onclick="setExpClassView('comp')">2) 조성에 의한 분류</button>
          <button class="sub-tab" data-expview="usage" onclick="setExpClassView('usage')">3) 용도에 의한 분류</button>
          <button class="sub-tab" data-expview="all" onclick="setExpClassView('all')">📋 3가지 모두 보기</button>
        </div>

        <div id="expView-perf">
          <h3 style="margin-top:4px;">1) 성능에 의한 분류</h3>
          <div class="table-wrap">${renderPerformanceClassTableHtml()}</div>
        </div>
        <div id="expView-comp" style="display:none;">
          <h3 style="margin-top:10px;">2) 조성에 의한 분류</h3>
          <div class="table-wrap">${renderCompositionClassTableHtml()}</div>
        </div>
        <div id="expView-usage" style="display:none;">
          <h3 style="margin-top:10px;">3) 용도에 의한 분류</h3>
          <div class="table-wrap">${renderUsageClassTableHtml()}</div>
        </div>
      </div>

      <!-- 2-3. 폭발의 기본원리, 효과 및 안전절차 -->
      <div class="card searchable">
        <h2><span>💥 2-3. 폭발의 기본원리, 효과 및 안전절차</span><span class="badge">10점 영역 · 폭발물대응실무 반영</span></h2>
        <div class="sub-tabs" id="effTabs">
          <button class="sub-tab active" data-effview="principle" onclick="setEffView('principle')">1) 기본원리 · 안전절차</button>
          <button class="sub-tab" data-effview="three" onclick="setEffView('three')">2) 폭발의 3대 효과 (압력·파동·열)</button>
          <button class="sub-tab" data-effview="phase" onclick="setEffView('phase')">3) 기상·응상·분진폭발</button>
          <button class="sub-tab" data-effview="all" onclick="setEffView('all')">📋 모두 보기</button>
        </div>

        <div id="effView-principle">
          <div class="grid-2" id="explosionPrinciplesGrid" style="margin-bottom:10px;"></div>
          <h3 style="margin-top:6px;">3단계 · 반응 전파 원리 (연소 → 폭연 → 폭굉)</h3>
          <div class="table-wrap">
            <table>
              <thead><tr><th>구분</th><th>반응 전파 속도</th><th>전달 메커니즘</th><th>주요 특징</th></tr></thead>
              <tbody id="combustionTableBody"></tbody>
            </table>
          </div>
          <div class="grid-2" style="margin-top:12px;">
            <div class="law-box">
              <strong>💥 폭발의 물리적 효과 (한눈에 요약)</strong>
              <ul class="clean" style="font-size:13px;" id="effectsList"></ul>
            </div>
            <div class="law-box" style="border-left-color:var(--green);">
              <strong>🛡️ EOD 현장 폭발물 대응 안전절차 (폭발 효과로부터 보호)</strong>
              <ul class="clean" style="font-size:13px;" id="safetyProceduresList"></ul>
            </div>
          </div>
        </div>

        <div id="effView-three" style="display:none;"></div>
        <div id="effView-phase" style="display:none;"></div>
      </div>

      <!-- 2-4. 화공품류(뇌관·도폭선 등) 품목별 구조·특성·성능시험 -->
      <div class="card searchable">
        <h2>
          <span>🧨 2-4. 화공품류(뇌관 · 도폭선 등) 품목별 구조 · 특성 · 성능시험</span>
          <span class="badge blue">품목별 핵심 정리</span>
        </h2>
        <div class="sub-tabs" id="pyroTabs">
          <button class="sub-tab active" data-pview="electric" onclick="setPyroView('electric')">1) 전기뇌관</button>
          <button class="sub-tab" data-pview="nonelec" onclick="setPyroView('nonelec')">2) 비전기식 뇌관</button>
          <button class="sub-tab" data-pview="electronic" onclick="setPyroView('electronic')">3) 전자뇌관 (IC)</button>
          <button class="sub-tab" data-pview="detcord" onclick="setPyroView('detcord')">4) 도폭선</button>
          <button class="sub-tab" data-pview="fuseCap" onclick="setPyroView('fuseCap')">5) 도화선·공업뇌관 (참고)</button>
          <button class="sub-tab" data-pview="shapedOther" onclick="setPyroView('shapedOther')">6) 성형폭약·기타 화공품</button>
          <button class="sub-tab" data-pview="all" onclick="setPyroView('all')">📋 모두 보기</button>
        </div>
        <div id="pyroView-electric"></div>
        <div id="pyroView-nonelec" style="display:none;"></div>
        <div id="pyroView-electronic" style="display:none;"></div>
        <div id="pyroView-detcord" style="display:none;"></div>
        <div id="pyroView-fuseCap" style="display:none;"></div>
        <div id="pyroView-shapedOther" style="display:none;"></div>
      </div>

      <!-- 2-5. 화약·폭약 공통 6대 성능시험 -->
      <div class="card searchable">
        <h2>
          <span>🔬 2-5. 화약·폭약 공통 6대 성능시험</span>
          <span class="badge green">폭속 · 맹도 · 위력 · 감도 · 안정도 · 후가스</span>
        </h2>
        <div id="testView-exp"></div>
      </div>
    </section>

    <!-- TAB 2-2: STORAGE, TRANSPORT, BLASTING & DISPOSAL (10 PTS ROW 2) -->
    <section id="part1-blast" class="tab-panel">
      <div class="card searchable">
        <h2>
          <span>⚖️ 1. 화약류 사용·저장·운반 방법 및 발파·폐기 시 기술상의 기준 (「총포·도검·화약류 등의 안전관리에 관한 법률」)</span>
          <span class="badge blue">시행령 · 시행규칙 원문</span>
        </h2>
        <div class="sub-tabs" id="firearmsLawTabs">
          <button class="sub-tab active" data-flview="use" onclick="setFirearmsLawView('use')">1) 사용·취급</button>
          <button class="sub-tab" data-flview="store" onclick="setFirearmsLawView('store')">2) 저장</button>
          <button class="sub-tab" data-flview="trans" onclick="setFirearmsLawView('trans')">3) 운반·적재·표지</button>
          <button class="sub-tab" data-flview="blasting" onclick="setFirearmsLawView('blasting')">4) 발파·초유폭약</button>
          <button class="sub-tab" data-flview="elecLarge" onclick="setFirearmsLawView('elecLarge')">5) 전기발파·대발파</button>
          <button class="sub-tab" data-flview="misfireDisposal" onclick="setFirearmsLawView('misfireDisposal')">6) 불발·발파후·폐기</button>
          <button class="sub-tab" data-flview="all" onclick="setFirearmsLawView('all')">📋 모두 보기</button>
        </div>
        <div id="flView-use"></div>
        <div id="flView-store" style="display:none;"></div>
        <div id="flView-trans" style="display:none;"></div>
        <div id="flView-blasting" style="display:none;"></div>
        <div id="flView-elecLarge" style="display:none;"></div>
        <div id="flView-misfireDisposal" style="display:none;"></div>
      </div>

      <div class="card searchable">
        <h2>
          <span>📘 2. 발파 표준안전 작업지침 전문</span>
          <span class="badge green">원문 100% · 제1~35조 · 별표 1~3</span>
        </h2>
        <div style="font-size:12px; color:var(--text-muted); margin-bottom:10px;" id="sbgMetaLine"></div>
        <div class="sub-tabs" id="sbgTabs">
          <button class="sub-tab active" data-sbgview="ch1" onclick="setSbgView('ch1')">제1장 총칙 (1~2조)</button>
          <button class="sub-tab" data-sbgview="ch2" onclick="setSbgView('ch2')">제2장 취급·관리 (3~11조)</button>
          <button class="sub-tab" data-sbgview="ch3" onclick="setSbgView('ch3')">제3장 천공·장약 (12~14조)</button>
          <button class="sub-tab" data-sbgview="ch4_1" onclick="setSbgView('ch4_1')">제4장-1절 전기발파 (15~21조)</button>
          <button class="sub-tab" data-sbgview="ch4_2" onclick="setSbgView('ch4_2')">제4장-2절 비전기발파 (22~26조)</button>
          <button class="sub-tab" data-sbgview="ch4_3" onclick="setSbgView('ch4_3')">제4장-3절 전자발파 (27~31조)</button>
          <button class="sub-tab" data-sbgview="ch5" onclick="setSbgView('ch5')">제5장 기폭·후조치 (32~35조+별표)</button>
          <button class="sub-tab" data-sbgview="all" onclick="setSbgView('all')">📋 전문 모두 보기</button>
        </div>
        <div id="sbgView-ch1"></div>
        <div id="sbgView-ch2" style="display:none;"></div>
        <div id="sbgView-ch3" style="display:none;"></div>
        <div id="sbgView-ch4_1" style="display:none;"></div>
        <div id="sbgView-ch4_2" style="display:none;"></div>
        <div id="sbgView-ch4_3" style="display:none;"></div>
        <div id="sbgView-ch5" style="display:none;"></div>
      </div>

      <div class="card searchable">
        <h2>
          <span>🧨 3. 화약류 발파 방법 교재 핵심 정리 (교재 제2장 p.114~120)</span>
          <span class="badge blue">저항계산 · 소요전압 · 결선비교</span>
        </h2>
        <div class="law-box" style="border-left-color:var(--blue); margin-bottom:12px;" id="blastSeqBox"></div>

        <div class="sub-tabs" id="blastGuideTabs">
          <button class="sub-tab active" data-bview="drill" onclick="setBlastView('drill')">1. 천공·준수사항</button>
          <button class="sub-tab" data-bview="charge" onclick="setBlastView('charge')">2. 장전·폭약선정·기폭점</button>
          <button class="sub-tab" data-bview="guard" onclick="setBlastView('guard')">3. 전색·대피·경계</button>
          <button class="sub-tab" data-bview="wire" onclick="setBlastView('wire')">4. 결선·저항계산·소요전압</button>
          <button class="sub-tab" data-bview="check" onclick="setBlastView('check')">5. 발파확인·불발처리</button>
          <button class="sub-tab" data-bview="all" onclick="setBlastView('all')">📋 전체 보기</button>
        </div>

        <div id="blastView-drill"></div>
        <div id="blastView-charge" style="display:none;"></div>
        <div id="blastView-guard" style="display:none;"></div>
        <div id="blastView-wire" style="display:none;"></div>
        <div id="blastView-check" style="display:none;"></div>
      </div>
    </section>

    <!-- TAB 3: PART 1 CIRCUIT -->
    <section id="part1-cir" class="tab-panel">
      <div class="card searchable">
        <h2>
          <span>💡 3-1. 전기전자 기초 개념 (구술 15초 컷 · EOD 실무 심화)</span>
          <span class="badge blue">1단계 완전정복</span>
        </h2>
        <div class="sub-tabs" id="cirBasicTabs">
          <button class="sub-tab active" data-cbview="core" onclick="setCirBasicView('core')">1) 전류·전압·저항 (구술 15초 컷)</button>
          <button class="sub-tab" data-cbview="concepts" onclick="setCirBasicView('concepts')">2) 전력·DC/AC·직병렬(실시간 회로)·단선/단락</button>
          <button class="sub-tab" data-cbview="deep" onclick="setCirBasicView('deep')">3) 💡 EOD 실무 심화 3원리</button>
          <button class="sub-tab" data-cbview="all" onclick="setCirBasicView('all')">📋 모두 보기</button>
        </div>
        <div id="cirBasicView-core"></div>
        <div id="cirBasicView-concepts" style="display:none;">
          <div id="cirConceptsContent"></div>
          <h3 style="margin-top:14px;">🧮 직렬 · 병렬 인터랙티브 회로 시뮬레이터 (저항 추가 · 실시간 회로도)</h3>
          <div class="grid-2" style="align-items:stretch;">
            <!-- Left Panel: Controls, Single-Row Resistors & Tabbed Step-by-Step Solution -->
            <div class="law-box" style="border-left-color:var(--blue); margin-bottom:0; display:flex; flex-direction:column;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                  <button type="button" class="sub-tab active" id="simModeSeriesBtn" onclick="setCirSimMode('series')">📏 직렬 (전압분배)</button>
                  <button type="button" class="sub-tab" id="simModeParallelBtn" onclick="setCirSimMode('parallel')">🔀 병렬 (전류분배)</button>
                </div>
                <div style="display:flex; gap:5px;">
                  <button type="button" class="btn btn-primary btn-sm" onclick="addSimResistor()">+ 저항</button>
                  <button type="button" class="btn btn-sm" onclick="resetSimDefaults()">초기화</button>
                </div>
              </div>
              <div id="simFormulaHint" style="font-size:11.5px; color:var(--text-muted); margin-bottom:8px;"></div>
              <div style="display:flex; gap:8px; align-items:flex-end; margin-bottom:8px;">
                <div style="width:92px; flex-shrink:0;">
                  <label class="field-label">전원 V (V)</label>
                  <input type="number" id="simV" value="12" step="any" style="padding:5px 7px; font-size:12.5px;" oninput="renderCirSim()" />
                </div>
                <div id="simResistorInputs" style="flex:1; display:grid; gap:5px; min-width:0;"></div>
              </div>
              <div id="simCalcOut" style="flex:1;"></div>
            </div>

            <!-- Right Panel: Fixed-Height Auto-Scaling Live Circuit SVG -->
            <div class="law-box" style="border-left-color:var(--accent); margin-bottom:0; display:flex; flex-direction:column;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <strong style="font-size:13.5px;" id="simSvgTitle">📐 실시간 회로도</strong>
                <span class="badge blue" id="simCountBadge">저항 3개</span>
              </div>
              <div id="simSvgBox" style="background:var(--bg-elev); border:1px solid var(--border); border-radius:10px; padding:8px; height:240px; display:flex; align-items:center; justify-content:center; overflow:hidden;"></div>
              <div id="simSummaryNote" style="font-size:12px; color:var(--text-muted); margin-top:8px; line-height:1.45;"></div>
            </div>
          </div>
        </div>
        <div id="cirBasicView-deep" style="display:none;"></div>
      </div>

      <div class="card searchable">
        <h2><span>⚡ 3-2. 전기전자 기본 법칙 (핵심 7대 법칙)</span><span class="badge">10점 · 구술 1문장 &amp; EOD 연계</span></h2>
        <div class="table-wrap">
          <table class="tb-table">
            <thead>
              <tr>
                <th class="center" style="width:21%;">법칙</th>
                <th class="center" style="width:24%;">공식 · 손가락 암기</th>
                <th class="center">구술 핵심 설명 및 EOD 현장 연결</th>
              </tr>
            </thead>
            <tbody id="circuitLawsBody"></tbody>
          </table>
        </div>
      </div>

      <div class="card searchable">
        <h2><span>🔌 3-3. 일반 전자 회로 구성요소</span><span class="badge">스위치 · 정류소자 · 트랜지스터 · 릴레이</span></h2>
        <div class="sub-tabs" id="cirCompTabs">
          <button class="sub-tab active" data-ccview="passive" onclick="setCirCompView('passive')">1) 수동소자 (R·C·L + 저항 색띠)</button>
          <button class="sub-tab" data-ccview="semi" onclick="setCirCompView('semi')">2) 반도체 · 정류소자 · TR · MOSFET · SCR</button>
          <button class="sub-tab" data-ccview="switch" onclick="setCirCompView('switch')">3) 릴레이(COM/NO/NC) · 스위치 · 센서</button>
          <button class="sub-tab" data-ccview="all" onclick="setCirCompView('all')">📋 모두 보기</button>
        </div>
        <div id="cirCompView-passive">
          <div id="cirCompPassiveContent"></div>
          <div class="law-box" style="border-left-color:var(--accent); margin-top:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
              <strong>🎨 4색띠 저항 판독표 &amp; 실시간 색띠 판독기</strong>
              <div style="display:flex; gap:5px; flex-wrap:wrap;">
                <button type="button" class="btn btn-sm" style="padding:3px 8px; font-size:11.5px;" onclick="setColorPreset(2,2,1,5)">220Ω</button>
                <button type="button" class="btn btn-sm" style="padding:3px 8px; font-size:11.5px;" onclick="setColorPreset(1,0,2,5)">1kΩ</button>
                <button type="button" class="btn btn-sm" style="padding:3px 8px; font-size:11.5px;" onclick="setColorPreset(4,7,2,5)">4.7kΩ</button>
                <button type="button" class="btn btn-sm" style="padding:3px 8px; font-size:11.5px;" onclick="setColorPreset(1,0,3,5)">10kΩ</button>
              </div>
            </div>
            <div style="font-size:12.5px; color:var(--text-muted); margin-bottom:4px;">암기: <strong>검(0)·갈(1)·빨(2)·주(3)·노(4)·초(5)·파(6)·보(7)·회(8)·흰(9)</strong> · 오차: <strong>금(±5%) · 은(±10%)</strong> · 공식 = (1째)(2째) × 10<sup>(3째)</sup> Ω</div>
            ${renderResistorColorLegendHtml(false)}
            <div class="grid-2" style="margin-top:10px; gap:10px; align-items:center;">
              <div style="display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:6px;">
                <div>
                  <label style="font-size:11px; margin:0 0 3px; display:block; color:var(--text-muted); font-weight:700;">1째 자리</label>
                  <select id="rb1" style="padding:5px 4px; font-size:12px;" onchange="renderColorBandCalc()">
                    <option value="1" selected>1 갈</option><option value="2">2 빨</option><option value="3">3 주</option><option value="4">4 노</option><option value="5">5 초</option><option value="6">6 파</option><option value="7">7 보</option><option value="8">8 회</option><option value="9">9 흰</option>
                  </select>
                </div>
                <div>
                  <label style="font-size:11px; margin:0 0 3px; display:block; color:var(--text-muted); font-weight:700;">2째 자리</label>
                  <select id="rb2" style="padding:5px 4px; font-size:12px;" onchange="renderColorBandCalc()">
                    <option value="0" selected>0 검</option><option value="1">1 갈</option><option value="2">2 빨</option><option value="3">3 주</option><option value="4">4 노</option><option value="5">5 초</option><option value="6">6 파</option><option value="7">7 보</option><option value="8">8 회</option><option value="9">9 흰</option>
                  </select>
                </div>
                <div>
                  <label style="font-size:11px; margin:0 0 3px; display:block; color:var(--text-muted); font-weight:700;">3째 승수</label>
                  <select id="rb3" style="padding:5px 4px; font-size:12px;" onchange="renderColorBandCalc()">
                    <option value="0">검 ×1</option><option value="1">갈 ×10</option><option value="2" selected>빨 ×100</option><option value="3">주 ×1k</option><option value="4">노 ×10k</option><option value="5">초 ×100k</option><option value="6">파 ×1M</option>
                  </select>
                </div>
                <div>
                  <label style="font-size:11px; margin:0 0 3px; display:block; color:var(--text-muted); font-weight:700;">4째 오차</label>
                  <select id="rb4" style="padding:5px 4px; font-size:12px;" onchange="renderColorBandCalc()">
                    <option value="5" selected>금 ±5%</option><option value="10">은 ±10%</option>
                  </select>
                </div>
              </div>
              <div id="rbOutBox" style="background:var(--bg-elev); border:1px solid var(--border); border-radius:8px; padding:8px 10px; display:flex; align-items:center; justify-content:space-between; gap:10px; min-height:74px;"></div>
            </div>
          </div>
        </div>
        <div id="cirCompView-semi" style="display:none;">
          ${renderSemiSymbolsStripHtml(false)}
          <div id="cirCompSemiContent"></div>
        </div>
        <div id="cirCompView-switch" style="display:none;">
          ${renderRelayDiagramHtml(false)}
          <div id="cirCompSwitchContent"></div>
        </div>
      </div>
    </section>

    <!-- TAB 4: PART 2 PRACTICAL -->
    <section id="part2-prac" class="tab-panel">
      <div class="notice warn">
        <span>🛡️</span>
        <div id="safetyNoteBox"></div>
      </div>
      <div class="grid-2">
        <div class="card searchable">
          <h2><span>📋 발파 절차 (구술 요약)</span><span class="badge blue">단계별 구술</span></h2>
          <div id="part2BlastingBox"></div>
        </div>
        <div class="card searchable">
          <h2><span>🧩 전폭약포 제작 · 도폭선 · 전기뇌관 점검 및 안전수칙</span><span class="badge">목차 · 저항 · 접지/미주전류</span></h2>
          <div id="part2PrimerSafetyBox"></div>
        </div>
      </div>
      <div class="card searchable">
        <h2><span>🛡️ 급조폭발물(IED) 처리 방법</span><span class="badge">물사출분쇄기 · 급조도구 · 수처리 · 로봇</span></h2>
        <div id="part2DisposalBox"></div>
      </div>
      <div class="card searchable">
        <h2><span>💧 IED 급조처리 · 물사출분쇄기 해체 분류 및 배치 원리</span><span class="badge blue">다방향성(Omni) · 포인트 · Mach-Stem</span></h2>
        ${renderDisruptionDiagramHtml(false)}
        <div id="part2DisruptionBox"></div>
      </div>
      <div class="card searchable">
        <h2>
          <span>📝 내 2과정 노트 모아보기</span>
          <button type="button" class="btn btn-primary btn-sm" onclick="openPart2NoteEditor()">➕ 2과정 노트 작성하기</button>
        </h2>
        <div id="part2MyNotesBox"></div>
      </div>
    </section>

    <!-- TAB 5: MY NOTES & GITHUB SYNC -->
    <section id="sync-tab" class="tab-panel">
      <div class="grid-2">
        <div class="card" id="editorAnchor">
          <h2>
            <span>📓 나만의 노트 · 동기화</span>
            <span class="badge green" id="ghConnBadge">💾 이 기기 바로 저장</span>
          </h2>
          <p style="font-size:12.5px; color:var(--text-muted); margin-top:0;">
            별도 설정 없이 바로 적고 <strong>[💾 저장]</strong>을 누르면 즉시 저장됩니다. <em>(PC↔휴대폰 자동 동기화가 필요할 때만 아래 선택 설정을 사용하세요.)</em>
          </p>

          <!-- GitHub Token Config Accordion (Optional) -->
          <details id="ghConfigDetails" style="background:var(--bg-soft); border:1px solid var(--border); border-radius:10px; padding:10px 12px; margin-bottom:12px;">
            <summary style="cursor:pointer; font-size:12.5px; font-weight:700; color:var(--text-muted);">🔑 (선택) PC↔휴대폰 GitHub 클라우드 동기화 설정</summary>
            <div style="margin-top:10px; display:grid; gap:8px;">
              <div style="font-size:12px; color:var(--text-muted);">
                1) <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" style="color:var(--blue);">GitHub 토큰 생성 페이지</a> 접속<br/>
                2) Repository access → <strong>Only select repositories</strong> → <code>eod-exam-prep</code> 선택<br/>
                3) Permissions → Repository permissions → <strong>Contents: Read and write</strong> 설정 후 생성<br/>
                4) 발급된 토큰(<code>github_pat_...</code>)을 아래에 붙여넣고 저장 *(이 기기 브라우저에만 저장됨)*
              </div>
              <input type="password" id="ghTokenInput" placeholder="github_pat_... 토큰 붙여넣기" />
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button class="btn btn-primary btn-sm" onclick="saveGhToken()">토큰 저장 및 연결 확인</button>
                <button class="btn btn-sm btn-danger" onclick="clearGhToken()">토큰 삭제</button>
                <button class="btn btn-sm" onclick="pullFromGitHub(true)">🔄 최신 데이터 불러오기</button>
                <button class="btn btn-sm btn-green" id="uploadLocalNotesBtn" style="display:none;" onclick="uploadLocalNotesToGitHub()">☁️ 이 기기 노트 클라우드로 올리기</button>
              </div>
              <div id="ghTokenStatus" class="sync-status" style="margin-top:4px;"></div>
            </div>
          </details>

          <!-- Add Form Type Tabs -->
          <div class="sub-tabs" id="editorFormTabs">
            <button class="sub-tab active" data-form="material" onclick="switchEditorForm('material')">📓 나만의 노트</button>
            <button class="sub-tab" data-form="flashcard" onclick="switchEditorForm('flashcard')">🧠 구술 Q&amp;A</button>
            <button class="sub-tab" data-form="case" onclick="switchEditorForm('case')">📰 사건 사례</button>
          </div>

          <!-- Form 1: Custom Material (My Notes) -->
          <div id="form-material" class="editor-form">
            <div class="grid-2" style="gap:8px; margin-bottom:8px;">
              <div>
                <label class="field-label">분류</label>
                <select id="matCat">
                  <option value="나만의 노트">📓 자유 노트</option>
                  <option value="배경지식">1과정 ① 배경지식</option>
                  <option value="일반화약학">1과정 ②-1 일반화약학</option>
                  <option value="사용·저장·운반·발파·폐기">1과정 ②-2 사용·저장·운반·발파·폐기</option>
                  <option value="회로이론">1과정 ③ 회로이론</option>
                  <option value="2과정 실습·안전">2과정 실습·안전</option>
                  <option value="처리절차 구술">2과정 처리절차 구술</option>
                </select>
              </div>
              <div>
                <label class="field-label">제목</label>
                <input type="text" id="matTitle" placeholder="예: 시험 직전 핵심 암기 정리" />
              </div>
            </div>
            <div style="margin-bottom:8px;">
              <label class="field-label">한 줄 요약 (선택)</label>
              <input type="text" id="matSummary" placeholder="핵심 요약 또는 메모" />
            </div>
            <div style="margin-bottom:10px;">
              <label class="field-label">내용 (줄바꿈마다 항목으로 깔끔하게 정리됨)</label>
              <textarea id="matPoints" placeholder="자유롭게 적어두세요.&#10;줄을 바꾸면 항목별로 깔끔하게 표시됩니다."></textarea>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              <button class="btn btn-primary" id="matSubmitBtn" onclick="addMaterialAndSync()">💾 노트 저장</button>
              <button class="btn btn-sm" id="matCancelEditBtn" style="display:none;" onclick="cancelEditMaterial()">수정 취소</button>
            </div>
          </div>

          <!-- Form 2: Flashcard -->
          <div id="form-flashcard" class="editor-form" style="display:none;">
            <div style="margin-bottom:8px;">
              <label class="field-label">영역</label>
              <select id="newFcCat">
                <option value="배경지식">배경지식</option>
                <option value="화약학·법령">화약학·법령</option>
                <option value="회로이론">회로이론</option>
                <option value="처리절차">처리절차</option>
              </select>
            </div>
            <div style="margin-bottom:8px;">
              <label class="field-label">구술 예상 질문</label>
              <input type="text" id="newFcQ" placeholder="예: 비전기뇌관의 장점은?" />
            </div>
            <div style="margin-bottom:10px;">
              <label class="field-label">모범 답변</label>
              <textarea id="newFcA" placeholder="구술할 핵심 키워드와 답변을 입력하세요."></textarea>
            </div>
            <button class="btn btn-primary" onclick="addFlashcardAndSync()">💾 Q&amp;A 추가</button>
          </div>

          <!-- Form 3: Case -->
          <div id="form-case" class="editor-form" style="display:none;">
            <div class="grid-2" style="gap:8px; margin-bottom:8px;">
              <div><label class="field-label">사건명</label><input type="text" id="caseTitle" placeholder="예: OO 사건" /></div>
              <div><label class="field-label">연도 / 지역·국가</label><input type="text" id="caseMeta" placeholder="예: 2024 / 국내 (서울)" /></div>
            </div>
            <div class="grid-2" style="gap:8px; margin-bottom:8px;">
              <div>
                <label class="field-label">구분</label>
                <select id="caseRegion"><option value="국내">국내</option><option value="국외">국외</option></select>
              </div>
              <div><label class="field-label">기폭방식</label><input type="text" id="caseInitiation" placeholder="예: 시한식(타이머) / 지령식(원격)" /></div>
            </div>
            <div style="margin-bottom:8px;"><label class="field-label">사용 폭약 (분류·명칭)</label><input type="text" id="caseExplosive" placeholder="예: 과산화물계(TATP), ANFO 계열 등" /></div>
            <div style="margin-bottom:8px;"><label class="field-label">주요 특성</label><input type="text" id="caseChar" placeholder="예: 밀폐 용기 + 파편 결합, 위장 형태 등" /></div>
            <div style="margin-bottom:8px;"><label class="field-label">발생 개요</label><input type="text" id="caseOverview" placeholder="표적 및 사건 경위" /></div>
            <div style="margin-bottom:8px;"><label class="field-label">피해 양상</label><input type="text" id="caseDamage" placeholder="인명·시설 피해 규모" /></div>
            <div style="margin-bottom:10px;"><label class="field-label">대테러·EOD 시사점</label><textarea id="caseLessons" style="min-height:60px;" placeholder="현장 대응·예방 시사점"></textarea></div>
            <button class="btn btn-primary" onclick="addCaseAndSync()">💾 사건 추가</button>
          </div>

          <div id="syncStatusBox" class="sync-status"></div>
        </div>

        <div class="card searchable">
          <h2><span>📚 나만의 노트 목록</span><span class="badge blue" id="customCountBadge">0건</span></h2>
          <p style="font-size:12.5px; color:var(--text-muted); margin-top:0;">
            직접 적거나 AI에게 요청해 추가한 나만의 노트가 여기에 정리되며, PDF·Markdown 문서에도 함께 수록됩니다.
          </p>
          <div id="customMaterialsManageList"></div>
        </div>
      </div>
    </section>

    <!-- TAB 6: Q&A ONLY -->
    <section id="qa-tab" class="tab-panel">
      <div class="card">
        <h2>
          <span>🧠 구술 예상문제 플래시카드</span>
          <div style="display:flex; gap:6px; align-items:center;">
            <span class="badge green" id="fcProgressBadge">암기 0 / 0</span>
            <button class="btn btn-sm btn-primary" onclick="openEditorForm('flashcard')">+ Q&amp;A 추가</button>
          </div>
        </h2>
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px;">
          <select id="fcCategory" style="width:auto; min-width:155px;" onchange="renderFlashcard(); renderQaList();">
            <option value="all">전체 영역</option>
            <option value="배경지식">① 배경지식</option>
            <option value="화약학·법령">② 화약학·법령</option>
            <option value="회로이론">③ 회로 이론</option>
            <option value="처리절차">④ 처리절차</option>
          </select>
          <button class="btn btn-sm" onclick="shuffleFlashcards()">🔀 섞기</button>
          <button class="btn btn-sm" onclick="resetMastered()">암기 기록 초기화</button>
        </div>
        <div class="progress-track" style="margin-bottom:12px;"><div class="progress-fill" id="fcProgressBar"></div></div>
        <div class="fc-container" id="fcCard" onclick="toggleFlashcardAnswer()">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="badge" id="fcTag">영역</span>
              <span style="font-size:12px; color:var(--text-muted);" id="fcCounter">1 / 1</span>
            </div>
            <div class="fc-q" id="fcQuestion"></div>
            <div class="fc-a" id="fcAnswer"></div>
          </div>
          <div style="font-size:11.5px; color:var(--text-muted); margin-top:12px;">💡 카드를 누르면 모범 답변이 열립니다.</div>
        </div>
        <div style="display:flex; justify-content:space-between; gap:8px; margin-top:12px; flex-wrap:wrap;">
          <div style="display:flex; gap:6px;">
            <button class="btn" onclick="prevFlashcard()">◀ 이전</button>
            <button class="btn" onclick="nextFlashcard()">다음 ▶</button>
          </div>
          <button class="btn btn-primary" id="fcMasterBtn" onclick="toggleMastered()">✅ 암기 완료</button>
        </div>
      </div>

      <div class="card searchable">
        <h2>
          <span>📖 전체 구술 Q&amp;A 한눈에 보기</span>
          <span class="badge blue" id="qaListCountBadge">0문항</span>
        </h2>
        <div id="qaListContainer"></div>
      </div>
    </section>

    <!-- TAB 6 (LAST): SCORE SHEET REFERENCE ONLY -->
    <section id="score-ref" class="tab-panel">
      <div class="card searchable">
        <h2>
          <span>📋 폭발물처리요원 실기시험 채점표 (참고용)</span>
          <span class="badge">총 100점 · 4할(40점) 미만 불합격</span>
        </h2>
        <p style="font-size:13px; color:var(--text-muted); margin-top:0;">
          수시로 평가 영역과 배점 비중을 확인하기 위한 참고표입니다. (제1과정 구술 5분/50점 + 제2과정 실습·구술 10분/50점)
        </p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th style="width: 115px;">과정</th>
                <th style="width: 130px;">종목</th>
                <th class="center" style="width: 85px;">시간</th>
                <th class="center" style="width: 65px;">배점</th>
                <th>측정내용</th>
              </tr>
            </thead>
            <tbody id="scoreRefTableBody"></tbody>
          </table>
        </div>

        <h3>항목별 5단계 등급 배점 기준 (외부 전문 심사위원 차등 부여)</h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th class="center">구분</th>
                <th class="center">우수 (100%)</th>
                <th class="center">양호 (80%)</th>
                <th class="center">보통 (60%)</th>
                <th class="center">미흡 (40%)</th>
                <th class="center">취약 (20%)</th>
                <th class="center">미응답 (0%)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td class="center"><strong>20점 만점</strong></td><td class="center">20</td><td class="center">16</td><td class="center">12</td><td class="center">8</td><td class="center">4</td><td class="center">0</td></tr>
              <tr><td class="center"><strong>15점 만점</strong></td><td class="center">15</td><td class="center">12</td><td class="center">9</td><td class="center">6</td><td class="center">3</td><td class="center">0</td></tr>
              <tr><td class="center"><strong>10점 만점</strong></td><td class="center">10</td><td class="center">8</td><td class="center">6</td><td class="center">4</td><td class="center">2</td><td class="center">0</td></tr>
              <tr><td class="center"><strong>5점 만점(참고)</strong></td><td class="center">5</td><td class="center">4</td><td class="center">3</td><td class="center">2</td><td class="center">1</td><td class="center">0</td></tr>
            </tbody>
          </table>
        </div>
        <div class="law-box" style="margin-top: 12px; font-size: 13px;" id="passRuleBox"></div>
      </div>
    </section>
  </main>

  <!-- Floating Explosive Spec Popover -->
  <div id="expPopover" class="exp-popover" role="tooltip" aria-hidden="true"></div>

  <script>
    const REPO_OWNER = "jwpol66";
    const REPO_NAME = "eod-exam-prep";
    const DATA_FILE = "content.json";

    const EMBEDDED_DATA = ${initialDataJson};
    const PYRO_DIAGRAMS = ${JSON.stringify(getPyroDiagramMap(false)).replace(/<\//g, "<\\/")};
    let appData = JSON.parse(JSON.stringify(EMBEDDED_DATA));

    const STORAGE_KEY = "knp_eod_exam_prep_v2";
    const TOKEN_KEY = "knp_eod_gh_token";
    let uiState = loadUiState();

    function loadUiState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            checklist: parsed.checklist || {},
            mastered: parsed.mastered || {},
            theme: parsed.theme || "dark",
            localMaterials: parsed.localMaterials || [],
            localFlashcards: parsed.localFlashcards || [],
            localCases: parsed.localCases || []
          };
        }
      } catch (e) {}
      return { checklist: {}, mastered: {}, theme: "dark", localMaterials: [], localFlashcards: [], localCases: [] };
    }
    function getAllMaterials() {
      const local = (uiState.localMaterials || []).map((m, i) => ({ ...m, _origin: "local", _idx: i }));
      const remote = (appData.customMaterials || []).map((m, i) => ({ ...m, _origin: "remote", _idx: i }));
      return [...local, ...remote];
    }
    function getAllCases() {
      return [...(appData.part1Background.cases || []), ...(uiState.localCases || [])];
    }
    function getAllFlashcards() {
      return [...(appData.flashcards || []), ...(uiState.localFlashcards || [])];
    }
    function saveUiState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(uiState)); } catch (e) {} }
    function esc(str) {
      let s = String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      if (s.includes("①") && s.includes("②")) {
        s = s.replace(/([^\\n(\\[])\\s*(?:[\\/·]\\s*)?([①②③④⑤⑥⑦⑧⑨⑩])(?=\\s)/g, "$1<br/>$2");
      }
      return s;
    }

    /* ==================== NAVIGATION & THEME ==================== */
    function openTab(tabId, scrollElId) {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
      document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === tabId));
      if (scrollElId) {
        const target = document.getElementById(scrollElId);
        if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
    document.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", () => openTab(btn.dataset.tab));
    });

    function openEditorForm(formName) {
      openTab("sync-tab", "editorAnchor");
      switchEditorForm(formName);
    }
    function switchEditorForm(formName) {
      document.querySelectorAll("#editorFormTabs .sub-tab").forEach(b => b.classList.toggle("active", b.dataset.form === formName));
      document.querySelectorAll(".editor-form").forEach(f => f.style.display = "none");
      const target = document.getElementById("form-" + formName);
      if (target) target.style.display = "block";
    }

    /* ==================== CASES FILTER & ACCORDION ==================== */
    let currentCaseFilter = "국내";
    function setCaseFilter(region) {
      currentCaseFilter = region;
      document.querySelectorAll("#caseFilterTabs .sub-tab").forEach(b => b.classList.toggle("active", b.dataset.region === region));
      renderCases();
    }
    function renderCases() {
      const all = getAllCases();
      const krList = all.filter(c => c.region === "국내");
      const abroadList = all.filter(c => c.region !== "국내");
      document.getElementById("cntKr").textContent = krList.length;
      document.getElementById("cntAbroad").textContent = abroadList.length;
      document.getElementById("cntAll").textContent = all.length;
      const cntTabEl = document.getElementById("cntCasesTab");
      if (cntTabEl) cntTabEl.textContent = all.length;

      const list = currentCaseFilter === "국내" ? krList : currentCaseFilter === "국외" ? abroadList : all;
      const container = document.getElementById("casesListContainer");
      if (list.length === 0) {
        container.innerHTML = '<div style="font-size:13px; color:var(--text-muted); padding:12px 0;">등록된 사건 사례가 없습니다.</div>';
        return;
      }
      container.innerHTML = list.map((c, idx) => {
        const isKr = c.region === "국내";
        return '<div class="case-card searchable" onclick="this.classList.toggle(\\'open\\')">' +
          '<div class="case-summary">' +
            '<div class="case-title-wrap">' +
              '<span class="case-num">' + (idx + 1) + '</span>' +
              '<strong>' + esc(c.title) + '</strong>' +
              '<span class="badge ' + (isKr ? "green" : "blue") + '">' + esc(c.meta) + '</span>' +
            '</div>' +
            '<span class="case-arrow">▼</span>' +
          '</div>' +
          '<div class="case-body" onclick="event.stopPropagation()">' +
            '<div class="case-row"><strong>▪ 사건 개요:</strong> ' + esc(c.overview) + '</div>' +
            '<div class="case-row"><strong>▪ 주요 특성:</strong> ' + esc(c.characteristic || "-") + '</div>' +
            '<div class="case-row exp"><strong>▪ 사용 폭약:</strong> ' + esc(c.explosive || "-") + '</div>' +
            '<div class="case-row"><strong>▪ 기폭방식:</strong> ' + esc(c.initiation || "-") + '</div>' +
            '<div class="case-row dmg"><strong>▪ 피해 양상:</strong> ' + esc(c.damage) + '</div>' +
            '<div class="case-row lesson"><strong>▪ 경찰·EOD 시사점:</strong> ' + esc(c.lessons) + '</div>' +
          '</div>' +
        '</div>';
      }).join("");
    }
    function toggleAllCases(open) {
      document.querySelectorAll("#casesListContainer .case-card").forEach(el => el.classList.toggle("open", !!open));
    }

    function setExpClassView(view) {
      document.querySelectorAll("#expClassTabs .sub-tab").forEach(b => b.classList.toggle("active", b.dataset.expview === view));
      const showAll = view === "all";
      document.getElementById("expView-perf").style.display = (showAll || view === "perf") ? "block" : "none";
      document.getElementById("expView-comp").style.display = (showAll || view === "comp") ? "block" : "none";
      document.getElementById("expView-usage").style.display = (showAll || view === "usage") ? "block" : "none";
    }

    function setBgView(view) {
      document.querySelectorAll("#bgSectionTabs .sub-tab").forEach(b => b.classList.toggle("active", b.dataset.bgview === view));
      const showAll = view === "all";
      ["ied", "cases"].forEach(k => {
        const el = document.getElementById("bgView-" + k);
        if (el) el.style.display = (showAll || view === k) ? "block" : "none";
      });
    }

    function setPyroView(view) {
      document.querySelectorAll("#pyroTabs .sub-tab").forEach(b => b.classList.toggle("active", b.dataset.pview === view));
      const showAll = view === "all";
      ["electric", "nonelec", "electronic", "detcord", "fuseCap", "shapedOther"].forEach(k => {
        const el = document.getElementById("pyroView-" + k);
        if (el) el.style.display = (showAll || view === k) ? "block" : "none";
      });
    }

    function setFirearmsLawView(view) {
      document.querySelectorAll("#firearmsLawTabs .sub-tab").forEach(b => b.classList.toggle("active", b.dataset.flview === view));
      const showAll = view === "all";
      ["use", "store", "trans", "blasting", "elecLarge", "misfireDisposal"].forEach(k => {
        const el = document.getElementById("flView-" + k);
        if (el) el.style.display = (showAll || view === k) ? "block" : "none";
      });
    }

    function setSbgView(view) {
      document.querySelectorAll("#sbgTabs .sub-tab").forEach(b => b.classList.toggle("active", b.dataset.sbgview === view));
      const showAll = view === "all";
      ["ch1", "ch2", "ch3", "ch4_1", "ch4_2", "ch4_3", "ch5"].forEach(k => {
        const el = document.getElementById("sbgView-" + k);
        if (el) el.style.display = (showAll || view === k) ? "block" : "none";
      });
    }

    function setBlastView(view) {
      document.querySelectorAll("#blastGuideTabs .sub-tab").forEach(b => b.classList.toggle("active", b.dataset.bview === view));
      const showAll = view === "all";
      ["drill", "charge", "guard", "wire", "check"].forEach(k => {
        const el = document.getElementById("blastView-" + k);
        if (el) el.style.display = (showAll || view === k) ? "block" : "none";
      });
    }

    function setEffView(view) {
      document.querySelectorAll("#effTabs .sub-tab").forEach(b => b.classList.toggle("active", b.dataset.effview === view));
      const showAll = view === "all";
      ["principle", "three", "phase"].forEach(k => {
        const el = document.getElementById("effView-" + k);
        if (el) el.style.display = (showAll || view === k) ? "block" : "none";
      });
    }

    function setCirBasicView(view) {
      document.querySelectorAll("#cirBasicTabs .sub-tab").forEach(b => b.classList.toggle("active", b.dataset.cbview === view));
      const showAll = view === "all";
      ["core", "concepts", "deep"].forEach(k => {
        const el = document.getElementById("cirBasicView-" + k);
        if (el) el.style.display = (showAll || view === k) ? "block" : "none";
      });
      if (showAll || view === "concepts") renderCirSim();
    }

    function setCirCompView(view) {
      document.querySelectorAll("#cirCompTabs .sub-tab").forEach(b => b.classList.toggle("active", b.dataset.ccview === view));
      const showAll = view === "all";
      ["passive", "semi", "switch"].forEach(k => {
        const el = document.getElementById("cirCompView-" + k);
        if (el) el.style.display = (showAll || view === k) ? "block" : "none";
      });
      if (showAll || view === "passive") renderColorBandCalc();
    }

    function applyTheme() {
      if (uiState.theme === "light") document.body.classList.add("light-mode");
      else document.body.classList.remove("light-mode");
    }
    applyTheme();
    document.getElementById("themeToggle").addEventListener("click", () => {
      uiState.theme = uiState.theme === "light" ? "dark" : "light";
      applyTheme(); saveUiState();
    });

    /* ==================== GLOBAL SEARCH (FULL-TEXT + SUB-TAB AUTO-JUMP) ==================== */
    let lastSearchResults = [];
    const TAB_NAME_MAP = {
      "part1-bg": "① 배경지식",
      "part1-exp": "②-1 일반화약학",
      "part1-blast": "②-2 사용·저장·운반·발파·폐기",
      "part1-cir": "③ 회로이론",
      "part2-prac": "2과정 실습·구술",
      "sync-tab": "노트",
      "qa-tab": "Q&A",
      "score-ref": "채점표"
    };
    const SUBTAB_NAME_MAP = {
      "bgView-ied": "IED 정의·분류", "bgView-cases": "사건 사례",
      "expView-perf": "성능 분류", "expView-comp": "조성 분류", "expView-usage": "용도 분류",
      "effView-principle": "폭발 원리·안전절차", "effView-three": "폭발 3대 효과(압력·파동·열)", "effView-phase": "기상·응상·분진폭발",
      "pyroView-electric": "전기뇌관", "pyroView-nonelec": "비전기뇌관", "pyroView-electronic": "전자뇌관",
      "pyroView-detcord": "도폭선", "pyroView-fuseCap": "도화선·공업뇌관", "pyroView-shapedOther": "성형폭약·기타",
      "flView-use": "총포법 사용·취급", "flView-store": "총포법 저장", "flView-trans": "총포법 운반",
      "flView-blasting": "총포법 발파·초유", "flView-elecLarge": "총포법 전기·대발파", "flView-misfireDisposal": "총포법 불발·폐기",
      "sbgView-ch1": "작업지침 제1장", "sbgView-ch2": "작업지침 제2장", "sbgView-ch3": "작업지침 제3장",
      "sbgView-ch4_1": "작업지침 전기발파", "sbgView-ch4_2": "작업지침 비전기발파", "sbgView-ch4_3": "작업지침 전자발파",
      "sbgView-ch5": "작업지침 제5장·별표",
      "blastView-drill": "교재 천공", "blastView-charge": "교재 장전", "blastView-guard": "교재 전색·경계",
      "blastView-wire": "교재 결선·저항", "blastView-check": "교재 발파확인·불발",
      "cirBasicView-core": "전압·전류·저항", "cirBasicView-concepts": "전력·DC/AC·단선/단락/접지", "cirBasicView-deep": "EOD 실무 심화",
      "cirCompView-passive": "수동소자(R·C·L)·색띠", "cirCompView-semi": "반도체·정류소자·TR·MOSFET·SCR", "cirCompView-switch": "릴레이·스위치·센서"
    };

    function makeSearchSnippet(rawText, q) {
      const clean = String(rawText || "").replace(/\\s+/g, " ").trim();
      const idx = clean.toLowerCase().indexOf(q);
      if (idx < 0) return esc(clean.slice(0, 95));
      const start = Math.max(0, idx - 32);
      const end = Math.min(clean.length, idx + q.length + 58);
      const prefix = start > 0 ? "…" : "";
      const suffix = end < clean.length ? "…" : "";
      const before = esc(clean.slice(start, idx));
      const match = esc(clean.slice(idx, idx + q.length));
      const after = esc(clean.slice(idx + q.length, end));
      return prefix + before + "<mark>" + match + "</mark>" + after + suffix;
    }

    function flashElement(el) {
      if (!el) return;
      el.classList.remove("search-jump-flash");
      void el.offsetWidth;
      el.classList.add("search-jump-flash");
      setTimeout(() => el.classList.remove("search-jump-flash"), 2300);
    }

    function openSubTabForElement(el) {
      if (!el) return;
      const bg = el.closest("[id^='bgView-']");
      if (bg) setBgView(bg.id.replace("bgView-", ""));
      const exp = el.closest("[id^='expView-']");
      if (exp) setExpClassView(exp.id.replace("expView-", ""));
      const eff = el.closest("[id^='effView-']");
      if (eff) setEffView(eff.id.replace("effView-", ""));
      const pyro = el.closest("[id^='pyroView-']");
      if (pyro) setPyroView(pyro.id.replace("pyroView-", ""));
      const fl = el.closest("[id^='flView-']");
      if (fl) setFirearmsLawView(fl.id.replace("flView-", ""));
      const sbg = el.closest("[id^='sbgView-']");
      if (sbg) setSbgView(sbg.id.replace("sbgView-", ""));
      const bl = el.closest("[id^='blastView-']");
      if (bl) setBlastView(bl.id.replace("blastView-", ""));
      const cb = el.closest("[id^='cirBasicView-']");
      if (cb) setCirBasicView(cb.id.replace("cirBasicView-", ""));
      const cc = el.closest("[id^='cirCompView-']");
      if (cc) setCirCompView(cc.id.replace("cirCompView-", ""));
    }

    function collectSearchResults(q) {
      const results = [];
      const seenKey = new Set();

      // 1. Explosive Specs (25종 팝업 물성·위력계수·용도·연기색)
      const specs = (appData.part1Explosives && appData.part1Explosives.explosiveSpecs) || [];
      specs.forEach((sp, idx) => {
        const blob = [sp.name, sp.category, sp.formula, sp.usage, sp.form, sp.vod, sp.re, sp.ignition, sp.freezing, sp.smoke, ...(sp.traits || [])].join(" ");
        if (blob.toLowerCase().includes(q)) {
          results.push({
            type: "expSpec",
            badgeCls: "exp",
            loc: "🧪 화약·폭약 물성",
            title: sp.name + (sp.re ? " (RE: " + sp.re + ")" : ""),
            snippet: makeSearchSnippet(blob, q),
            specIdx: idx
          });
        }
      });

      // 2. All 27 Incident Cases (국내 + 국외 전체)
      const allCases = getAllCases();
      allCases.forEach(c => {
        const blob = [c.title, c.meta, c.overview, c.characteristic, c.explosive, c.initiation, c.damage, c.lessons].join(" ");
        if (blob.toLowerCase().includes(q)) {
          results.push({
            type: "case",
            badgeCls: "case",
            loc: "📰 사건사례 · " + (c.region === "국내" ? "국내" : "국외"),
            title: c.title + " (" + c.meta + ")",
            snippet: makeSearchSnippet(blob, q),
            caseTitle: c.title,
            caseRegion: c.region === "국내" ? "국내" : "국외"
          });
        }
      });

      // 3. All DOM content blocks across ALL tabs & hidden sub-tabs (using textContent!)
      document.querySelectorAll(".tab-panel").forEach(panel => {
        const tabId = panel.id;
        if (tabId === "sync-tab") {
          // Search saved custom materials inside sync-tab
          panel.querySelectorAll("#materialsListContainer .law-box").forEach(el => {
            const txt = (el.textContent || "").trim();
            if (txt.toLowerCase().includes(q)) {
              const titleEl = el.querySelector("strong");
              results.push({
                type: "dom",
                badgeCls: "",
                loc: "📓 노트",
                title: titleEl ? titleEl.textContent.trim().slice(0, 48) : "저장된 노트",
                snippet: makeSearchSnippet(txt, q),
                tabId,
                el
              });
            }
          });
          return;
        }
        const candidates = panel.querySelectorAll(".law-box, table tbody tr, .qa-list-item, .check-item");
        candidates.forEach(el => {
          if (el.closest("#casesListContainer")) return; // handled in step 2
          const txt = (el.textContent || "").trim();
          if (!txt || !txt.toLowerCase().includes(q)) return;
          const key = tabId + "|" + txt.slice(0, 60);
          if (seenKey.has(key)) return;
          seenKey.add(key);

          const subEl = el.closest("[id^='bgView-'], [id^='expView-'], [id^='effView-'], [id^='pyroView-'], [id^='flView-'], [id^='sbgView-'], [id^='blastView-'], [id^='cirBasicView-'], [id^='cirCompView-']");
          const subLabel = (subEl && SUBTAB_NAME_MAP[subEl.id]) ? " · " + SUBTAB_NAME_MAP[subEl.id] : "";
          const strongEl = el.querySelector("strong, .qa-list-q");
          const cardH2 = el.closest(".card") ? el.closest(".card").querySelector("h2 span") : null;
          let title = strongEl ? strongEl.textContent.trim() : (cardH2 ? cardH2.textContent.trim() : TAB_NAME_MAP[tabId]);
          if (title.length > 52) title = title.slice(0, 52) + "…";

          results.push({
            type: "dom",
            badgeCls: "",
            loc: (TAB_NAME_MAP[tabId] || tabId) + subLabel,
            title,
            snippet: makeSearchSnippet(txt, q),
            tabId,
            el
          });
        });
      });

      return results;
    }

    function renderSearchDropdown(q) {
      const pop = document.getElementById("searchResultsPop");
      const clearBtn = document.getElementById("searchClearBtn");
      if (clearBtn) clearBtn.classList.toggle("show", q.length > 0);
      if (q.length < 2) {
        pop.classList.remove("show");
        pop.innerHTML = "";
        lastSearchResults = [];
        return;
      }
      lastSearchResults = collectSearchResults(q);
      if (lastSearchResults.length === 0) {
        pop.innerHTML = '<div class="sr-header"><span>검색 결과 0건</span></div><div style="padding:14px 10px; font-size:12.5px; color:var(--text-muted); text-align:center;">일치하는 내용이 없습니다. 다른 키워드로 검색해 보세요.</div>';
        pop.classList.add("show");
        return;
      }
      const shown = lastSearchResults.slice(0, 40);
      pop.innerHTML =
        '<div class="sr-header"><span>총 <strong>' + lastSearchResults.length + '</strong>건 찾음 (클릭 시 해당 위치로 바로 이동)</span><span>Enter: 첫 결과</span></div>' +
        shown.map((r, i) =>
          '<button type="button" class="sr-item" onclick="jumpToSearchResult(' + i + ')">' +
            '<div class="sr-top"><span class="sr-loc ' + r.badgeCls + '">' + esc(r.loc) + '</span><span class="sr-title">' + esc(r.title) + '</span></div>' +
            '<div class="sr-snip">' + r.snippet + '</div>' +
          '</button>'
        ).join("");
      pop.classList.add("show");
    }

    function jumpToSearchResult(idx) {
      const r = lastSearchResults[idx];
      if (!r) return;
      document.getElementById("searchResultsPop").classList.remove("show");

      if (r.type === "expSpec") {
        openTab("part1-exp");
        setExpClassView("all");
        setTimeout(() => {
          const termEl = document.querySelector('#part1-exp .exp-term[data-spec-idx="' + r.specIdx + '"]');
          if (termEl) {
            termEl.scrollIntoView({ behavior: "smooth", block: "center" });
            setTimeout(() => showExpPopover(termEl), 280);
          }
        }, 80);
        return;
      }

      if (r.type === "case") {
        openTab("part1-bg");
        setBgView("cases");
        setCaseFilter(r.caseRegion);
        setTimeout(() => {
          const cards = document.querySelectorAll("#casesListContainer .case-card");
          for (const card of cards) {
            const strong = card.querySelector(".case-title-wrap strong");
            if (strong && strong.textContent.trim() === r.caseTitle) {
              card.classList.add("open");
              card.scrollIntoView({ behavior: "smooth", block: "center" });
              flashElement(card);
              break;
            }
          }
        }, 80);
        return;
      }

      if (r.type === "dom" && r.el) {
        openTab(r.tabId);
        openSubTabForElement(r.el);
        setTimeout(() => {
          r.el.scrollIntoView({ behavior: "smooth", block: "center" });
          flashElement(r.el);
        }, 80);
      }
    }

    function clearGlobalSearch() {
      const inp = document.getElementById("globalSearch");
      inp.value = "";
      renderSearchDropdown("");
      inp.focus();
    }

    const globalSearchInput = document.getElementById("globalSearch");
    globalSearchInput.addEventListener("input", e => {
      renderSearchDropdown(e.target.value.trim().toLowerCase());
    });
    globalSearchInput.addEventListener("focus", e => {
      const q = e.target.value.trim().toLowerCase();
      if (q.length >= 2) renderSearchDropdown(q);
    });
    globalSearchInput.addEventListener("keydown", e => {
      if (e.key === "Enter" && lastSearchResults.length > 0) {
        e.preventDefault();
        jumpToSearchResult(0);
      } else if (e.key === "Escape") {
        document.getElementById("searchResultsPop").classList.remove("show");
      }
    });
    document.addEventListener("click", e => {
      if (!e.target.closest(".search-box")) {
        const pop = document.getElementById("searchResultsPop");
        if (pop) pop.classList.remove("show");
      }
    });

    /* ==================== RENDER ALL FROM appData ==================== */
    function renderAll() {
      document.getElementById("metaSubtext").textContent = appData.meta.subtitle + " · 업데이트 " + appData.meta.updatedAt;
      document.getElementById("safetyNoteBox").innerHTML = "<strong>안전 안내:</strong> " + esc(appData.meta.safetyNote);
      document.getElementById("passRuleBox").innerHTML = "<strong>※ 불합격 기준:</strong> " + esc(appData.meta.passRule);

      // Tab 1: IED & Cases
      document.getElementById("iedDefBox").innerHTML = "<strong>구술용 표준 정의:</strong> " + esc(appData.part1Background.iedDefinition);
      document.getElementById("iedCompGrid").innerHTML = appData.part1Background.iedComponents.map(c =>
        '<div class="law-box"><strong>' + esc(c.name) + '</strong><br/><span style="font-size:13px; color:var(--text-muted);">' + esc(c.desc) + '</span></div>'
      ).join("");
      const ic = appData.part1Background.iedClassifications;
      const icEl = document.getElementById("iedClassContainer");
      if (ic && icEl) {
        icEl.innerHTML =
          '<h3 style="margin-top:2px;">1) 운반 · 배치 수단별 분류 (P · V · D 등 BIED 계열)</h3>' +
          '<div class="table-wrap"><table class="tb-table"><thead><tr><th class="center" style="width:14%;">약어</th><th class="center" style="width:23%;">영문 명칭</th><th class="center" style="width:17%;">한글 의미</th><th class="center">EOD 대응 포인트</th></tr></thead><tbody>' +
            (ic.delivery || []).map(r => '<tr><td class="center tb-head"><strong>' + esc(r.code) + '</strong></td><td>' + esc(r.eng) + '</td><td><strong>' + esc(r.kor) + '</strong></td><td>' + esc(r.point) + '</td></tr>').join("") +
          '</tbody></table></div>' +
          '<h3 style="margin-top:14px;">2) 작동(기폭) 방식별 분류 (EOD 현장 대응 4대 축)</h3>' +
          '<div class="table-wrap"><table class="tb-table"><thead><tr><th class="center" style="width:14%;">약어</th><th class="center" style="width:23%;">영문 명칭</th><th class="center" style="width:17%;">한글 의미</th><th class="center">EOD 현장 대응 핵심</th></tr></thead><tbody>' +
            (ic.initiation || []).map(r => '<tr><td class="center tb-head"><strong>' + esc(r.code) + '</strong></td><td>' + esc(r.eng) + '</td><td><strong>' + esc(r.kor) + '</strong></td><td>' + esc(r.point) + '</td></tr>').join("") +
          '</tbody></table></div>' +
          '<h3 style="margin-top:14px;">3) 실기 구술 연관 위협 개념</h3>' +
          '<div class="grid-3">' +
            (ic.related || []).map(r => '<div class="law-box" style="border-left-color:var(--blue);"><strong>' + esc(r.code) + '</strong> <span class="badge blue" style="margin-left:4px;">' + esc(r.kor) + '</span><br/><span style="font-size:12.5px; color:var(--text-muted); display:block; margin-top:4px;">' + esc(r.point) + '</span></div>').join("") +
          '</div>';
      }
      renderCases();

      // Tab 2: Explosives & Law
      document.getElementById("chemDefBox").innerHTML = esc(appData.part1Explosives.chemicalDefinition || "");
      const ep = appData.part1Explosives.explosionPrinciples;
      if (ep) {
        document.getElementById("explosionPrinciplesGrid").innerHTML =
          '<div class="law-box" style="border-left-color:var(--blue);"><strong>1단계 · 폭발의 기본 원리 (구술 핵심)</strong><div style="font-size:13px; margin:5px 0 6px; font-weight:700;">🗣️ ' + esc(ep.concept) + '</div>' +
            (ep.moelExplosionDef ? '<div style="font-size:12.5px; color:var(--blue); margin:0 0 6px; padding:5px 8px; background:var(--blue-soft); border-radius:6px;"><strong>📘 발파 표준안전 작업지침 정의:</strong> ' + esc(ep.moelExplosionDef) + '</div>' : '') +
            (ep.fourSteps ? '<ul class="clean" style="font-size:12.5px;">' + ep.fourSteps.map(st => '<li>' + esc(st) + '</li>').join("") + '</ul>' : '') +
          '</div>' +
          '<div class="law-box"><strong>2단계 · 화학적 폭발의 3대 성립 조건</strong><ul class="clean" style="font-size:13px;">' +
            ep.threeConditions.map(c => '<li>' + esc(c) + '</li>').join("") +
            '<li style="color:var(--accent); font-weight:700;">' + esc(ep.oxygenNote) + '</li>' +
          '</ul></div>';
      }
      document.getElementById("combustionTableBody").innerHTML = appData.part1Explosives.combustionCompare.map(r =>
        '<tr><td><strong>' + esc(r.type) + '</strong></td><td><span class="badge">' + esc(r.speed) + '</span></td><td>' + esc(r.mechanism) + '</td><td>' + esc(r.feature) + '</td></tr>'
      ).join("");
      document.getElementById("effectsList").innerHTML = appData.part1Explosives.effects.map(e => '<li>' + esc(e) + '</li>').join("");
      document.getElementById("safetyProceduresList").innerHTML = (appData.part1Explosives.safetyProcedures || []).map(s => '<li>' + esc(s) + '</li>').join("");

      const eed = appData.part1Explosives.explosionEffectsDetail;
      if (eed) {
        const colorMap = { accent: "var(--accent)", blue: "var(--blue)", red: "var(--red)" };
        const threeEl = document.getElementById("effView-three");
        if (threeEl) {
          threeEl.innerHTML =
            '<div style="font-size:12px; color:var(--text-muted); margin-bottom:8px;">📘 출처: ' + esc(eed.source) + '</div>' +
            (eed.threeEffects || []).map(ef =>
              '<div class="law-box" style="border-left-color:' + (colorMap[ef.accent] || "var(--accent)") + '; margin-bottom:10px;">' +
                '<strong style="font-size:14px;">' + esc(ef.title) + '</strong>' +
                '<ul class="clean" style="font-size:13px; margin-top:6px;">' + (ef.points || []).map(p => '<li>' + esc(p) + '</li>').join("") + '</ul>' +
              '</div>'
            ).join("");
        }
        const phaseEl = document.getElementById("effView-phase");
        if (phaseEl && eed.phaseExplosions && eed.dustExplosion) {
          phaseEl.innerHTML =
            '<div class="grid-2" style="margin-bottom:10px;">' +
              '<div class="law-box" style="border-left-color:var(--blue);">' +
                '<strong style="font-size:14px;">☁️ 기상폭발 vs 응상폭발</strong>' +
                '<ul class="clean" style="font-size:13px; margin-top:6px;">' +
                  '<li>' + esc(eed.phaseExplosions.gasPhase) + '</li>' +
                  '<li>' + esc(eed.phaseExplosions.condensedPhase) + '</li>' +
                '</ul>' +
                '<div class="table-wrap" style="margin-top:8px;"><table class="tb-table"><thead><tr><th class="center" style="width:36%;">비중 구분 (공기=1.0)</th><th class="center">기상폭발성 가스 · 유증기</th></tr></thead><tbody>' +
                  (eed.phaseExplosions.gasGravityTable || []).map(r => '<tr><td class="tb-head"><strong>' + esc(r.group) + '</strong></td><td>' + esc(r.items) + '</td></tr>').join("") +
                '</tbody></table></div>' +
              '</div>' +
              '<div class="law-box" style="border-left-color:var(--accent);">' +
                '<strong style="font-size:14px;">🌫️ 분진폭발 (연쇄 3단계 · 3대 연소 원리)</strong>' +
                '<ul class="clean" style="font-size:13px; margin-top:6px;">' +
                  '<li><strong>성립 원리:</strong> ' + esc(eed.dustExplosion.mechanism) + '</li>' +
                  '<li><strong>연쇄 단계:</strong> ' + esc(eed.dustExplosion.chainSteps) + '</li>' +
                '</ul>' +
                '<div class="table-wrap" style="margin-top:8px;"><table class="tb-table"><thead><tr><th class="center" style="width:26%;">연소단계</th><th class="center">내용</th></tr></thead><tbody>' +
                  (eed.dustExplosion.combustionTypes || []).map(r => '<tr><td class="tb-head"><strong>' + esc(r.stage) + '</strong></td><td>' + esc(r.desc) + '</td></tr>').join("") +
                '</tbody></table></div>' +
              '</div>' +
            '</div>';
        }
      }

      const pyroItems = appData.part1Explosives.pyrotechnicsByItem || [];
      pyroItems.forEach(item => {
        const el = document.getElementById("pyroView-" + item.id);
        if (!el) return;
        const diagHtml = (item.diagramKey && PYRO_DIAGRAMS[item.diagramKey]) ? PYRO_DIAGRAMS[item.diagramKey] : "";
        el.innerHTML =
          '<h3 style="margin-top:4px;">' + esc(item.tabLabel) + ' — ' + esc(item.title) + '</h3>' +
          diagHtml +
          '<div class="law-box" style="border-left-color:var(--blue); margin-bottom:10px;">' +
            '<div style="font-size:13px;"><strong>⚡ 작동 에너지:</strong> ' + esc(item.energy) + '</div>' +
            '<div style="font-size:13px; margin-top:4px;"><strong>🔧 내부 구조:</strong> ' + esc(item.structure) + '</div>' +
            '<ul class="clean" style="font-size:13px; margin-top:6px;">' + (item.features || []).map(f => '<li>' + esc(f) + '</li>').join("") + '</ul>' +
          '</div>' +
          '<div class="table-wrap" style="margin-bottom:10px;"><table class="tb-table"><thead><tr><th class="center" style="width:24%;">🔬 전용 성능시험 · 점검</th><th class="center">시험 방법 및 판정 기준</th></tr></thead><tbody>' +
            (item.tests || []).map(t => '<tr><td class="tb-head"><strong>' + esc(t.name) + '</strong></td><td>' + esc(t.criteria) + '</td></tr>').join("") +
          '</tbody></table></div>' +
          '<div class="law-box" style="border-left-color:var(--red);"><strong>⚠️ 취급 · 안전 주의사항</strong><ul class="clean" style="font-size:13px; margin-top:4px;">' +
            (item.safety || []).map(s => '<li>' + esc(s) + '</li>').join("") +
          '</ul></div>';
      });

      const pt = appData.part1Explosives.performanceTestsGuide;
      if (pt) {
        document.getElementById("testView-exp").innerHTML =
          '<div class="table-wrap"><table class="tb-table"><thead><tr><th class="center" style="width:16%;">구분</th><th class="center" style="width:22%;">대표 시험법</th><th class="center" style="width:36%;">시험 방법 및 측정 지표</th><th class="center">핵심 평가 목적</th></tr></thead><tbody>' +
            pt.explosiveTests.map(t =>
              '<tr><td class="tb-head"><strong>' + esc(t.category) + '</strong></td><td><strong>' + esc(t.testName) + '</strong></td><td>' + esc(t.methodAndMetric) + '</td><td>' + esc(t.keyPoint) + '</td></tr>'
            ).join("") +
          '</tbody></table></div>';
      }

      const fl = appData.part1Explosives.firearmsLaw;
      if (fl) {
        const renderArticleGroup = (arr, borderColor) =>
          (arr || []).map(art =>
            '<div class="law-box" style="border-left-color:' + borderColor + '; margin-bottom:10px;">' +
              '<strong style="font-size:14px;">' + esc(art.article) + '</strong>' +
              (art.intro ? '<div style="font-size:12.5px; color:var(--text-muted); margin:4px 0 7px;">' + esc(art.intro) + '</div>' : '') +
              '<ul class="clean" style="list-style:none; padding-left:4px; font-size:13px;">' + (art.clauses || []).map(cl => '<li style="margin-bottom:5px;">' + esc(cl) + '</li>').join("") + '</ul>' +
            '</div>'
          ).join("");
        document.getElementById("flView-use").innerHTML = renderArticleGroup(fl.use, "var(--accent)");
        document.getElementById("flView-store").innerHTML = renderArticleGroup(fl.store, "var(--blue)");
        document.getElementById("flView-trans").innerHTML = renderArticleGroup(fl.trans, "var(--green)");
        document.getElementById("flView-blasting").innerHTML = renderArticleGroup(fl.blasting, "var(--accent)");
        document.getElementById("flView-elecLarge").innerHTML = renderArticleGroup(fl.elecLarge, "var(--red)");
        document.getElementById("flView-misfireDisposal").innerHTML = renderArticleGroup(fl.misfireDisposal, "var(--blue)");
      }

      const sbg = appData.part1Explosives.standardBlastingGuideline;
      if (sbg) {
        const metaEl = document.getElementById("sbgMetaLine");
        if (metaEl) metaEl.textContent = sbg.title + " " + sbg.meta + " — 국가법령정보센터 원문 그대로 수록";
        const renderAppHtml = (apps) => (apps || []).map(ap => {
          let inner = "";
          if (ap.lines) {
            inner += '<ul class="clean" style="list-style:none; padding-left:4px; font-size:13px;">' + ap.lines.map(ln => '<li style="margin-bottom:4px;">' + esc(ln) + '</li>').join("") + '</ul>';
          }
          if (ap.tableRows) {
            inner += '<div class="table-wrap"><table class="tb-table"><thead><tr><th class="center" style="width:18%;">작업의 종류</th><th class="center">대책</th></tr></thead><tbody>' +
              ap.tableRows.map(r => '<tr><td class="tb-head"><strong>' + esc(r.work) + '</strong></td><td><ul class="clean" style="font-size:12.5px; margin:0;">' + r.measures.map(m => '<li>' + esc(m) + '</li>').join("") + '</ul></td></tr>').join("") +
            '</tbody></table></div>';
          }
          if (ap.subTables) {
            inner += ap.subTables.map(st =>
              '<h4 style="margin:10px 0 6px; font-size:13px; color:var(--accent);">' + esc(st.subTitle) + '</h4>' +
              '<div class="table-wrap"><table class="tb-table"><thead><tr><th class="center" style="width:48%;">원 인</th><th class="center">대 책</th></tr></thead><tbody>' +
                st.rows.map(r => '<tr><td>' + esc(r.cause).replace(/\\n/g, "<br/>") + '</td><td>' + esc(r.action).replace(/\\n/g, "<br/>") + '</td></tr>').join("") +
              '</tbody></table></div>'
            ).join("");
          }
          return '<div class="law-box" style="border-left-color:var(--green); margin-top:10px;"><strong style="font-size:14px;">' + esc(ap.title) + '</strong><div style="margin-top:6px;">' + inner + '</div></div>';
        }).join("");

        (sbg.chapters || []).forEach(ch => {
          const el = document.getElementById("sbgView-" + ch.id);
          if (!el) return;
          let html = '<h3 style="margin-top:4px;">' + esc(ch.title) + '</h3>';
          (ch.sections || []).forEach(sec => {
            if (sec.sectionTitle) html += '<div style="font-weight:800; font-size:13px; color:var(--blue); margin:10px 0 6px;">▪ ' + esc(sec.sectionTitle) + '</div>';
            (sec.articles || []).forEach(a => {
              html += '<div class="law-box" style="border-left-color:var(--blue); margin-bottom:8px;">' +
                '<strong style="font-size:13.5px; color:var(--accent);">' + esc(a.heading) + '</strong>' +
                '<div style="font-size:13px; margin-top:4px; line-height:1.65;">' +
                  (a.lines || []).map(ln => {
                    const isSub = /^[가나다라마바사아자차카타파하]\\./.test(ln);
                    const isNum = /^\\d+\\./.test(ln);
                    const pad = isSub ? "padding-left:20px;" : (isNum ? "padding-left:10px;" : "");
                    return '<div style="margin-bottom:4px; ' + pad + '">' + esc(ln) + '</div>';
                  }).join("") +
                '</div>' +
              '</div>';
            });
          });
          if (ch.id === "ch5") html += renderAppHtml(sbg.appendices);
          el.innerHTML = html;
        });
      }

      const bg = appData.part1Explosives.blastingGuide;
      if (bg) {
        document.getElementById("blastSeqBox").innerHTML = "<strong>★ 표준 발파 순서 (10단계):</strong> " + esc(bg.sequence);

        document.getElementById("blastView-drill").innerHTML =
          '<h3 style="margin-top:4px;">1) 천공위치 선정 및 천공 준수사항</h3>' +
          '<div class="law-box" style="font-size:13px;"><strong>선정 기준:</strong> ' + esc(bg.drilling.position) + '<br/><div style="margin-top:6px;"><span class="formula-pill">' + esc(bg.drilling.energyFormula) + '</span></div></div>' +
          '<div class="law-box" style="border-left-color:var(--blue);"><strong>⚠️ 천공 시 준수사항</strong><ul class="clean" style="font-size:13px;">' + bg.drilling.rules.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>';

        document.getElementById("blastView-charge").innerHTML =
          '<h3 style="margin-top:8px;">2) 전폭약포 · 천공점검 · 장전 및 폭약 선정 · 기폭점</h3>' +
          '<div class="grid-2">' +
            '<div class="law-box"><strong>장전 밀도 · 사압현상 · 안전수칙</strong><ul class="clean" style="font-size:13px;">' + bg.charging.prepAndCheck.concat(bg.charging.densityAndSafety).map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
            '<div class="law-box" style="border-left-color:var(--green);"><strong>🎯 암반·조건별 폭약의 선정</strong><ul class="clean" style="font-size:13px;">' + bg.charging.explosiveSelection.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
          '</div>' +
          '<div class="grid-2">' +
            '<div class="law-box" style="border-left-color:var(--blue);"><strong>ANFO 장전작업 안전기준 (발파 표준안전 작업지침)</strong><ul class="clean" style="font-size:13px;">' + bg.charging.anfoRules.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
            '<div class="law-box"><strong>뇌관의 기폭작용 3가지 &amp; 기폭점 위치 분류</strong><ul class="clean" style="font-size:13px;"><li><strong>기폭작용:</strong> ' + esc(bg.charging.detonatorActions.join(" · ")) + '</li>' + bg.charging.initiationTypes.map(x => '<li><strong>' + esc(x.type) + ':</strong> ' + esc(x.desc) + '</li>').join("") + '</ul></div>' +
          '</div>';

        document.getElementById("blastView-guard").innerHTML =
          '<h3 style="margin-top:8px;">3) 전색 · 대피 및 경계 · 대발파 사전 검토</h3>' +
          '<div class="grid-2">' +
            '<div class="law-box"><strong>전색의 효과 및 원칙</strong><ul class="clean" style="font-size:13px;">' + bg.stemmingAndGuard.stemming.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
            '<div class="law-box" style="border-left-color:var(--green);"><strong>대피 장소 3조건</strong><ul class="clean" style="font-size:13px;">' + bg.stemmingAndGuard.shelterConditions.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
            '<div class="law-box" style="border-left-color:var(--blue);"><strong>경계원 배치 시 확인사항 4가지</strong><ul class="clean" style="font-size:13px;">' + bg.stemmingAndGuard.guardChecks.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
            '<div class="law-box"><strong>대발파 실시 시 사전 검토사항 4가지</strong><ul class="clean" style="font-size:13px;">' + bg.stemmingAndGuard.largeBlastReview.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
          '</div>';

        const rc = bg.wiringAndFiring.resistanceCalc;
        const rcHtml = rc ? (
          '<div class="grid-2" style="margin-bottom:10px;">' +
            '<div class="law-box" style="border-left-color:var(--blue);"><strong>🧮 전기뇌관 직렬·병렬 저항 계산법 &amp; 각선 저항</strong><ul class="clean" style="font-size:13px;">' +
              '<li><span class="formula-pill">' + esc(rc.seriesFormula) + '</span></li>' +
              '<li><span class="formula-pill">' + esc(rc.parallelFormula) + '</span></li>' +
              rc.basicRules.map(x => '<li>' + esc(x) + '</li>').join("") +
              '<li><strong>각선 길이별 저항:</strong> ' + esc(rc.wireLengthRef.join(" · ")) + '</li>' +
            '</ul></div>' +
            '<div class="law-box" style="border-left-color:var(--green);"><strong>📌 도폭선 용도 (PS · SB 공법) 및 안전 원리</strong><ul class="clean" style="font-size:13px;">' +
              rc.detCordUses.map(x => '<li>' + esc(x) + '</li>').join("") +
            '</ul></div>' +
          '</div>'
        ) : '';

        document.getElementById("blastView-wire").innerHTML =
          '<h3 style="margin-top:8px;">4) 결선 및 점화 · 저항 계산 · 미주전류 · 소요전압 · 비전기/전자뇌관</h3>' +
          rcHtml +
          '<div class="table-wrap" style="margin-bottom:10px;"><table class="tb-table"><thead><tr><th class="center" style="width:110px;">구분</th><th class="center">장점</th><th class="center">단점</th></tr></thead><tbody>' +
            bg.wiringAndFiring.wiringCompare.map(w =>
              '<tr><td class="center tb-group"><strong>' + esc(w.type) + '</strong></td><td><ul class="clean" style="font-size:12.5px;">' + w.pros.map(p => '<li>' + esc(p) + '</li>').join("") + '</ul></td><td><ul class="clean" style="font-size:12.5px;">' + w.cons.map(c => '<li>' + esc(c) + '</li>').join("") + '</ul></td></tr>'
            ).join("") +
          '</tbody></table></div>' +
          '<div class="grid-2">' +
            '<div class="law-box" style="border-left-color:var(--red);"><strong>⚡ 미주전류 기준 &amp; 전기발파 위험 환경</strong><ul class="clean" style="font-size:13px;"><li><strong>미주전류:</strong> ' + esc(bg.wiringAndFiring.strayCurrent) + '</li><li><strong>위험 환경:</strong> ' + esc(bg.wiringAndFiring.dangerEnv.join(" · ")) + '</li>' + bg.wiringAndFiring.postElectricBlast.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
            '<div class="law-box" style="border-left-color:var(--blue);"><strong>📐 발파 회로 소요 전압 계산 공식</strong><ul class="clean" style="font-size:13px;">' + bg.wiringAndFiring.voltageFormulas.map(v => '<li><strong>' + esc(v.type) + ':</strong> <span class="formula-pill">' + esc(v.formula) + '</span></li>').join("") + '<li style="color:var(--text-muted); font-size:12px;">' + esc(bg.wiringAndFiring.voltageLegend) + '</li></ul></div>' +
            '<div class="law-box" style="border-left-color:var(--green);"><strong>비전기식 뇌관의 결선·특징 (핵심 수치)</strong><ul class="clean" style="font-size:13px;">' + bg.wiringAndFiring.nonElectric.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
            '<div class="law-box"><strong>발파모선·보조모선 배선 주의 &amp; 전자뇌관 특징</strong><ul class="clean" style="font-size:13px;">' + bg.wiringAndFiring.leadWireRules.map(x => '<li>' + esc(x) + '</li>').join("") + '<li><strong>전자뇌관 특징:</strong> ' + esc(bg.wiringAndFiring.electronicDetonator.join(" · ")) + '</li></ul></div>' +
          '</div>';

        document.getElementById("blastView-check").innerHTML =
          '<h3 style="margin-top:8px;">5) 발파 확인 · 불발/잔류약 원인 및 불발 시 처리 방법</h3>' +
          '<div class="grid-2">' +
            '<div class="law-box" style="border-left-color:var(--red);"><strong>불발 및 잔류약 발생원인</strong><ul class="clean" style="font-size:13px;"><li><strong>불발 원인:</strong> ' + esc(bg.checkAndMisfire.misfireCauses.join(" · ")) + '</li>' + bg.checkAndMisfire.residualCauses.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
            '<div class="law-box" style="border-left-color:var(--green);"><strong>✅ 불발 시 처리 방법 4가지</strong><ul class="clean" style="font-size:13px;">' + bg.checkAndMisfire.misfireHandling.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
            '<div class="law-box"><strong>회로 여기저기 불폭 원인 3가지</strong><ul class="clean" style="font-size:13px;">' + bg.checkAndMisfire.scatteredMisfireCauses.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
            '<div class="law-box" style="border-left-color:var(--blue);"><strong>직렬 결선 불발 원인 3가지</strong><ul class="clean" style="font-size:13px;">' + bg.checkAndMisfire.seriesMisfireCauses.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
          '</div>';
      }

      // Tab 3: Circuit
      const cb = appData.part1Circuit.basics;
      if (cb) {
        const coreEl = document.getElementById("cirBasicView-core");
        if (coreEl) {
          coreEl.innerHTML =
            '<div class="law-box" style="border-left-color:var(--blue); margin-bottom:10px;"><strong>🗣️ 옴의 법칙 연결 구술 모범 답안 (15초 컷)</strong><div style="font-size:13.5px; font-weight:700; margin-top:4px; line-height:1.55;">' + esc(cb.oralScript) + '</div></div>' +
            '<div class="table-wrap" style="margin-bottom:10px;"><table class="tb-table"><thead><tr><th class="center" style="width:16%;">항목</th><th class="center" style="width:15%;">기호 / 단위</th><th class="center" style="width:35%;">감독관용 1문장 구술 답변</th><th class="center">EOD 가산 포인트</th></tr></thead><tbody>' +
              (cb.threeElements || []).map(e => '<tr><td class="tb-head"><strong>' + esc(e.name) + '</strong></td><td class="center"><span class="formula-pill">' + esc(e.sym) + '</span></td><td>' + esc(e.oral) + '</td><td>' + esc(e.eod) + '</td></tr>').join("") +
            '</tbody></table></div>' +
            '<div class="law-box"><strong>⚠️ 단골 꼬리질문 대비 (전류/전자 방향 · 전선 저항 3요소)</strong><ul class="clean" style="font-size:13px; margin-top:4px;">' + (cb.followUpBasics || []).map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>';
        }
        const conEl = document.getElementById("cirConceptsContent");
        if (conEl) {
          conEl.innerHTML =
            '<div class="grid-2" style="margin-bottom:10px;">' +
              '<div class="law-box" style="border-left-color:var(--blue);"><strong>⚡ 전력(P) · 전력량(W) · 직류(DC)/교류(AC) · 정류</strong><ul class="clean" style="font-size:13px; margin-top:4px;">' + (cb.powerAndAcDc || []).map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
              '<div class="law-box" style="border-left-color:var(--green);"><strong>🛡️ 도체·부도체·반도체 &amp; 단선·단락·접지 (EOD 3대 용어)</strong><ul class="clean" style="font-size:13px; margin-top:4px;">' + (cb.materialsAndStates || []).map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>' +
            '</div>' +
            '<h3 style="margin-top:4px;">직렬 연결 vs 병렬 연결 비교 (저항 · 건전지)</h3>' +
            '<div class="table-wrap"><table class="tb-table"><thead><tr><th class="center" style="width:16%;">구분</th><th class="center" style="width:42%;">직렬 연결</th><th class="center" style="width:42%;">병렬 연결</th></tr></thead><tbody>' +
              (cb.seriesParallel || []).map(r => '<tr><td class="center tb-head"><strong>' + esc(r.item) + '</strong></td><td>' + esc(r.series) + '</td><td>' + esc(r.parallel) + '</td></tr>').join("") +
            '</tbody></table></div>';
        }
        const deepEl = document.getElementById("cirBasicView-deep");
        if (deepEl) {
          deepEl.innerHTML = (cb.eodDeepDives || []).map((dd, idx) =>
            '<div class="law-box" style="border-left-color:' + (idx === 0 ? "var(--red)" : idx === 1 ? "var(--accent)" : "var(--blue)") + '; margin-bottom:10px;">' +
              '<strong style="font-size:14px;">💡 ' + esc(dd.title) + '</strong>' +
              '<ul class="clean" style="font-size:13px; margin-top:5px;">' + (dd.points || []).map(p => '<li>' + esc(p) + '</li>').join("") + '</ul>' +
            '</div>'
          ).join("");
        }
      }
      document.getElementById("circuitLawsBody").innerHTML = appData.part1Circuit.laws.map(l => {
        const rawDesc = esc(l.desc);
        const formattedDesc = rawDesc
          .replace(/(\\[EOD[^\\]]*\\])/g, '<br/><span style="color:var(--blue); font-weight:800;">💡 $1</span>')
          .replace(/(※)/g, '<br/><span style="color:var(--accent); font-weight:700;">$1</span>');
        return '<tr><td class="tb-head"><strong>' + esc(l.name) + '</strong></td><td class="center"><span class="formula-pill" style="display:inline-block; white-space:normal;">' + esc(l.formula) + '</span></td><td style="line-height:1.65;">' + formattedDesc + '</td></tr>';
      }).join("");
      const cg = appData.part1Circuit.componentGuide;
      if (cg) {
        const fmtEod = s => esc(s)
          .replace(/(\\[EOD[^\\]]*\\])/g, '<br/><span style="color:var(--blue); font-weight:800;">💡 $1</span>')
          .replace(/(※)/g, '<br/><span style="color:var(--accent); font-weight:700;">$1</span>');

        const pasEl = document.getElementById("cirCompPassiveContent");
        if (pasEl) {
          pasEl.innerHTML =
            '<div class="law-box" style="border-left-color:var(--blue); margin-bottom:10px;"><strong>🗣️ 전자 회로 구성요소 전체 요약 (구술 도입부)</strong><div style="font-size:13px; margin-top:4px; line-height:1.55;">' + esc(cg.oralOverview) + '</div></div>' +
            '<div class="table-wrap"><table class="tb-table"><thead><tr><th class="center" style="width:17%;">소자</th><th class="center" style="width:13%;">기호 / 단위</th><th class="center" style="width:30%;">구술 1문장 정의 · 연결법</th><th class="center" style="width:14%;">DC / AC 특성</th><th class="center">극성 · 실물 구분 &amp; EOD 포인트</th></tr></thead><tbody>' +
              (cg.passive || []).map(p => '<tr><td class="tb-head"><strong>' + esc(p.name) + '</strong></td><td class="center"><span class="formula-pill">' + esc(p.sym) + '</span></td><td style="line-height:1.58;">' + esc(p.oral) + (p.conn ? '<div style="margin-top:5px; padding-top:4px; border-top:1px dashed var(--border); font-size:12px; color:var(--green);"><strong style="font-weight:800;">🔌 연결법:</strong> ' + esc(p.conn) + '</div>' : '') + '</td><td><strong>' + esc(p.dcAc) + '</strong></td><td style="line-height:1.6;">' + fmtEod(p.detail) + '</td></tr>').join("") +
            '</tbody></table></div>';
        }
        const semiEl = document.getElementById("cirCompSemiContent");
        if (semiEl) {
          semiEl.innerHTML =
            '<div class="table-wrap"><table class="tb-table"><thead><tr><th class="center" style="width:16%;">소자</th><th class="center" style="width:14%;">단자 / 극성</th><th class="center" style="width:30%;">구술 1문장 정의 · 연결법</th><th class="center" style="width:18%;">주요 역할</th><th class="center">실물 구분 · 구술 포인트</th></tr></thead><tbody>' +
              (cg.semiconductors || []).map(s => '<tr><td class="tb-head"><strong>' + esc(s.name) + '</strong></td><td style="font-size:12.5px;"><strong>' + esc(s.pins) + '</strong></td><td style="line-height:1.58;">' + esc(s.oral) + (s.conn ? '<div style="margin-top:5px; padding-top:4px; border-top:1px dashed var(--border); font-size:12px; color:var(--green);"><strong style="font-weight:800;">🔌 연결법:</strong> ' + esc(s.conn) + '</div>' : '') + '</td><td>' + esc(s.roles) + '</td><td style="line-height:1.6;">' + fmtEod(s.check) + '</td></tr>').join("") +
            '</tbody></table></div>';
        }
        const swEl = document.getElementById("cirCompSwitchContent");
        if (swEl) {
          swEl.innerHTML =
            '<div class="grid-3" style="margin-bottom:10px; gap:8px;">' +
              (cg.switchContacts || []).map((sc, idx) =>
                '<div class="law-box" style="margin-bottom:0; border-left-color:' + (idx === 0 ? "var(--accent)" : idx === 1 ? "var(--blue)" : "var(--green)") + ';"><strong>' + esc(sc.term) + '</strong><div style="font-size:12.5px; margin-top:4px; line-height:1.5;">' + esc(sc.desc) + '</div></div>'
              ).join("") +
            '</div>' +
            '<div class="table-wrap" style="margin-bottom:10px;"><table class="tb-table"><thead><tr><th class="center" style="width:20%;">구분</th><th class="center" style="width:25%;">주요 소자 종류</th><th class="center">작동 원리 · 연결법</th></tr></thead><tbody>' +
              (cg.switchesAndSensors || []).map(sw => '<tr><td class="tb-head"><strong>' + esc(sw.category) + '</strong></td><td><strong>' + esc(sw.types) + '</strong></td><td style="line-height:1.6;">' + esc(sw.principle) + (sw.conn ? '<div style="margin-top:5px; padding-top:4px; border-top:1px dashed var(--border); font-size:12px; color:var(--green);"><strong style="font-weight:800;">🔌 연결법:</strong> ' + esc(sw.conn) + '</div>' : '') + '</td></tr>').join("") +
            '</tbody></table></div>' +
            '<div class="law-box" style="border-left-color:var(--red);"><strong>💡 EOD 현장 실물 · X-ray 식별 및 안전 포인트</strong><ul class="clean" style="font-size:13px; margin-top:5px;">' +
              (cg.eodIdentificationTips || []).map(t => '<li>' + esc(t) + '</li>').join("") +
            '</ul></div>';
        }
        renderColorBandCalc();
      }

      // Tab 4: Part 2 Practical
      renderPart2Blasting();
      renderPart2PrimerSafety();
      renderPart2Disposal();
      renderPart2Disruption();
      renderPart2MyNotes();

      // Tab 5: My Notes & Tab 6: Q&A
      fcOrder = [...getAllFlashcards()];
      renderFlashcard();
      renderQaList();
      renderCustomMaterialsManageList();

      // Tab 6: Score Sheet Reference
      document.getElementById("scoreRefTableBody").innerHTML = appData.scoreItems.map((it, idx) => {
        let partCell = "";
        if (idx === 0) partCell = '<td rowspan="4" class="center" style="font-weight:800; background:var(--bg-soft);">제1과정<br/>구술<br/><span style="font-size:11.5px; color:var(--text-muted);">(5분 / 50점)</span></td>';
        if (idx === 4) partCell = '<td rowspan="4" class="center" style="font-weight:800; background:var(--bg-soft);">제2과정<br/>실습·구술<br/><span style="font-size:11.5px; color:var(--text-muted);">(10분 / 50점)</span></td>';
        return '<tr>' + partCell + '<td><strong>' + esc(it.name) + '</strong></td><td class="center">' + esc(it.time) + '</td><td class="center"><strong>' + it.max + '점</strong></td><td style="font-size:12.5px;">' + esc(it.desc) + '</td></tr>';
      }).join("");
      enhanceExplosiveTerms();
      renderSimInputs();
      renderCirSim();
    }

    /* ==================== INTERACTIVE DYNAMIC SERIES/PARALLEL CIRCUIT SIMULATOR ==================== */
    let cirSimState = {
      mode: "series",
      resistors: [2, 4, 6],
      selectedIdx: 0
    };

    function fmtNum(n) {
      if (!isFinite(n)) return "-";
      const r = Math.round(n * 1000) / 1000;
      return String(r);
    }

    function setCirSimMode(mode) {
      cirSimState.mode = mode;
      cirSimState.selectedIdx = 0;
      document.getElementById("simModeSeriesBtn").classList.toggle("active", mode === "series");
      document.getElementById("simModeParallelBtn").classList.toggle("active", mode === "parallel");
      if (mode === "series" && cirSimState.resistors.join(",") === "4,6,12") {
        cirSimState.resistors = [2, 4, 6];
        renderSimInputs();
      } else if (mode === "parallel" && cirSimState.resistors.join(",") === "2,4,6") {
        cirSimState.resistors = [4, 6, 12];
        renderSimInputs();
      }
      renderCirSim();
    }

    function addSimResistor() {
      if (cirSimState.resistors.length >= 6) return;
      const defaultNext = cirSimState.mode === "series" ? 4 : 12;
      cirSimState.resistors.push(defaultNext);
      cirSimState.selectedIdx = cirSimState.resistors.length - 1;
      renderSimInputs();
      renderCirSim();
    }

    function removeSimResistor(idx) {
      if (cirSimState.resistors.length <= 2) return;
      cirSimState.resistors.splice(idx, 1);
      if (cirSimState.selectedIdx >= cirSimState.resistors.length) {
        cirSimState.selectedIdx = cirSimState.resistors.length - 1;
      }
      renderSimInputs();
      renderCirSim();
    }

    function selectSimResistor(idx) {
      cirSimState.selectedIdx = idx;
      renderCirSim();
    }

    function updateSimResistor(idx, valStr) {
      cirSimState.resistors[idx] = parseFloat(valStr);
      renderCirSim();
    }

    function resetSimDefaults() {
      document.getElementById("simV").value = 12;
      cirSimState.resistors = cirSimState.mode === "series" ? [2, 4, 6] : [4, 6, 12];
      cirSimState.selectedIdx = 0;
      renderSimInputs();
      renderCirSim();
    }

    function renderSimInputs() {
      const box = document.getElementById("simResistorInputs");
      if (!box) return;
      const n = cirSimState.resistors.length;
      const canDel = n > 2;
      box.style.gridTemplateColumns = "repeat(" + n + ", minmax(0, 1fr))";
      box.innerHTML = cirSimState.resistors.map((val, i) =>
        '<div style="min-width:0;">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:3px;">' +
            '<label class="field-label" style="margin:0; font-size:11px;">R' + (i + 1) + '(Ω)</label>' +
            (canDel ? '<button type="button" onclick="removeSimResistor(' + i + ')" title="R' + (i + 1) + ' 삭제" style="border:none; background:transparent; color:var(--red); font-size:11px; font-weight:900; cursor:pointer; padding:0 2px; line-height:1;">✕</button>' : '') +
          '</div>' +
          '<input type="number" value="' + (isNaN(val) ? "" : val) + '" step="any" style="padding:5px 5px; font-size:12.5px; text-align:center;" oninput="updateSimResistor(' + i + ', this.value)" onfocus="selectSimResistor(' + i + ')" />' +
        '</div>'
      ).join("");
    }

    function renderSeriesCircuitSvg(V, rList, vList, Itot, selIdx) {
      const n = rList.length;
      const boxW = 86;
      const gap = 28;
      const startX = 112;
      const topY = 46;
      const botY = 126;
      const srcX = 48;
      const srcY = (topY + botY) / 2;
      const srcR = 20;
      const endX = startX + (n - 1) * (boxW + gap) + boxW;
      const rightX = endX + 36;

      let wires =
        '<path d="M' + srcX + ' ' + (srcY - srcR) + ' L' + srcX + ' ' + topY + ' L' + startX + ' ' + topY + '" fill="none" stroke="currentColor" stroke-width="2.2"/>' +
        '<path d="M' + endX + ' ' + topY + ' L' + rightX + ' ' + topY + ' L' + rightX + ' ' + botY + ' L' + srcX + ' ' + botY + ' L' + srcX + ' ' + (srcY + srcR) + '" fill="none" stroke="currentColor" stroke-width="2.2"/>';
      for (let i = 0; i < n - 1; i++) {
        const x1 = startX + i * (boxW + gap) + boxW;
        const x2 = startX + (i + 1) * (boxW + gap);
        wires += '<line x1="' + x1 + '" y1="' + topY + '" x2="' + x2 + '" y2="' + topY + '" stroke="currentColor" stroke-width="2.2"/>';
      }

      const boxes = rList.map((r, i) => {
        const x = startX + i * (boxW + gap);
        const isSel = i === selIdx;
        const strokeCol = isSel ? "#f59e0b" : "#38bdf8";
        const fillCol = isSel ? "rgba(245,158,11,0.28)" : "rgba(56,189,248,0.18)";
        return '<g style="cursor:pointer;" onclick="selectSimResistor(' + i + ')">' +
          '<rect x="' + x + '" y="' + (topY - 17) + '" width="' + boxW + '" height="34" rx="7" fill="' + fillCol + '" stroke="' + strokeCol + '" stroke-width="' + (isSel ? "2.8" : "2") + '"/>' +
          '<text x="' + (x + boxW / 2) + '" y="' + (topY + 4) + '" text-anchor="middle" fill="currentColor" font-size="12" font-weight="800">R' + (i + 1) + '=' + fmtNum(r) + 'Ω</text>' +
          '<text x="' + (x + boxW / 2) + '" y="' + (topY + 34) + '" text-anchor="middle" fill="#f59e0b" font-size="12" font-weight="900">' + fmtNum(vList[i]) + 'V</text>' +
        '</g>';
      }).join("");

      return '<svg viewBox="0 0 ' + (rightX + 24) + ' 156" preserveAspectRatio="xMidYMid meet" style="width:100%; height:100%; max-height:220px; display:block;" xmlns="http://www.w3.org/2000/svg">' +
        wires +
        '<text x="' + (srcX - 18) + '" y="' + (srcY - srcR - 5) + '" fill="#f59e0b" font-size="12" font-weight="900">+</text>' +
        '<text x="' + (srcX - 17) + '" y="' + (srcY + srcR + 14) + '" fill="#94a3b8" font-size="13" font-weight="900">−</text>' +
        '<circle cx="' + srcX + '" cy="' + srcY + '" r="' + srcR + '" fill="rgba(245,158,11,0.18)" stroke="#f59e0b" stroke-width="2.4"/>' +
        '<text x="' + srcX + '" y="' + (srcY + 4) + '" text-anchor="middle" fill="#f59e0b" font-size="12" font-weight="900">' + fmtNum(V) + 'V</text>' +
        boxes +
        '<text x="' + Math.round((srcX + rightX) / 2) + '" y="' + (botY + 20) + '" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="800">◀ 전체 전류 I = ' + fmtNum(Itot) + ' A (모든 저항 동일) ▶</text>' +
      '</svg>';
    }

    function renderParallelCircuitSvg(V, rList, iList, Itot, selIdx) {
      const n = rList.length;
      const topY = 28;
      const stepY = 44;
      const lastY = topY + (n - 1) * stepY;
      const returnY = lastY + 34; // dedicated bottom return wire well below last resistor!
      const srcX = 50;
      const leftBusX = 128;
      const boxX = 176;
      const boxW = 116;
      const rightBusX = 342;
      const srcY = (topY + returnY) / 2;
      const srcR = 20;

      // Outer loop: source top -> topY -> leftBusX; rightBusX -> returnY -> source bottom
      let wires =
        '<path d="M' + srcX + ' ' + (srcY - srcR) + ' L' + srcX + ' ' + topY + ' L' + leftBusX + ' ' + topY + '" fill="none" stroke="currentColor" stroke-width="2.2"/>' +
        '<line x1="' + leftBusX + '" y1="' + topY + '" x2="' + leftBusX + '" y2="' + lastY + '" stroke="currentColor" stroke-width="2.2"/>' +
        '<line x1="' + rightBusX + '" y1="' + topY + '" x2="' + rightBusX + '" y2="' + returnY + '" stroke="currentColor" stroke-width="2.2"/>' +
        '<path d="M' + rightBusX + ' ' + returnY + ' L' + srcX + ' ' + returnY + ' L' + srcX + ' ' + (srcY + srcR) + '" fill="none" stroke="currentColor" stroke-width="2.2"/>';

      let branches = "";
      rList.forEach((r, i) => {
        const y = topY + i * stepY;
        const isSel = i === selIdx;
        const strokeCol = isSel ? "#f59e0b" : "#22c55e";
        const fillCol = isSel ? "rgba(245,158,11,0.26)" : "rgba(34,197,94,0.18)";
        branches +=
          '<line x1="' + leftBusX + '" y1="' + y + '" x2="' + boxX + '" y2="' + y + '" stroke="currentColor" stroke-width="2.2"/>' +
          '<line x1="' + (boxX + boxW) + '" y1="' + y + '" x2="' + rightBusX + '" y2="' + y + '" stroke="currentColor" stroke-width="2.2"/>' +
          '<circle cx="' + leftBusX + '" cy="' + y + '" r="3.2" fill="currentColor"/>' +
          '<circle cx="' + rightBusX + '" cy="' + y + '" r="3.2" fill="currentColor"/>' +
          '<g style="cursor:pointer;" onclick="selectSimResistor(' + i + ')">' +
            '<rect x="' + boxX + '" y="' + (y - 15) + '" width="' + boxW + '" height="30" rx="7" fill="' + fillCol + '" stroke="' + strokeCol + '" stroke-width="' + (isSel ? "2.8" : "2") + '"/>' +
            '<text x="' + (boxX + boxW / 2) + '" y="' + (y + 4) + '" text-anchor="middle" fill="currentColor" font-size="12" font-weight="800">R' + (i + 1) + ' = ' + fmtNum(r) + 'Ω</text>' +
            '<text x="' + (rightBusX + 10) + '" y="' + (y + 4) + '" fill="' + (isSel ? "#f59e0b" : "#22c55e") + '" font-size="12" font-weight="900">I' + (i + 1) + '=' + fmtNum(iList[i]) + 'A</text>' +
          '</g>';
      });

      return '<svg viewBox="0 0 432 ' + (returnY + 30) + '" preserveAspectRatio="xMidYMid meet" style="width:100%; height:100%; max-height:220px; display:block;" xmlns="http://www.w3.org/2000/svg">' +
        wires +
        '<text x="' + (srcX - 18) + '" y="' + (srcY - srcR - 5) + '" fill="#f59e0b" font-size="12" font-weight="900">+</text>' +
        '<text x="' + (srcX - 17) + '" y="' + (srcY + srcR + 14) + '" fill="#94a3b8" font-size="13" font-weight="900">−</text>' +
        '<circle cx="' + srcX + '" cy="' + srcY + '" r="' + srcR + '" fill="rgba(245,158,11,0.18)" stroke="#f59e0b" stroke-width="2.4"/>' +
        '<text x="' + srcX + '" y="' + (srcY + 4) + '" text-anchor="middle" fill="#f59e0b" font-size="12" font-weight="900">' + fmtNum(V) + 'V</text>' +
        branches +
        '<text x="' + Math.round((srcX + rightBusX) / 2) + '" y="' + (returnY + 20) + '" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="800">총 전류 I총 = ' + fmtNum(Itot) + ' A · 각 가지 전압 ' + fmtNum(V) + 'V 동일</text>' +
      '</svg>';
    }

    function renderCirSim() {
      const V = parseFloat(document.getElementById("simV").value);
      const rVals = cirSimState.resistors.filter(x => !isNaN(x) && x > 0);
      const isSer = cirSimState.mode === "series";
      if (cirSimState.selectedIdx >= cirSimState.resistors.length) cirSimState.selectedIdx = 0;
      const selIdx = cirSimState.selectedIdx;

      const hintEl = document.getElementById("simFormulaHint");
      const titleEl = document.getElementById("simSvgTitle");
      const cntEl = document.getElementById("simCountBadge");
      const svgEl = document.getElementById("simSvgBox");
      const outEl = document.getElementById("simCalcOut");
      const noteEl = document.getElementById("simSummaryNote");

      if (hintEl) {
        hintEl.innerHTML = isSer
          ? '<span class="formula-pill">R총 = R₁+R₂+…</span> <span class="formula-pill">I = V/R총</span> <span class="formula-pill">Vₙ = V×(Rₙ/R총)</span>'
          : '<span class="formula-pill">1/R총 = 1/R₁+1/R₂+…</span> <span class="formula-pill">V 동일</span> <span class="formula-pill">Iₙ = V/Rₙ</span>';
      }
      if (titleEl) titleEl.textContent = isSer ? "📐 실시간 직렬 회로도 (저항 클릭 가능)" : "📐 실시간 병렬 회로도 (저항 클릭 가능)";
      if (cntEl) cntEl.textContent = "저항 " + cirSimState.resistors.length + "개 (최대 6개)";

      if (isNaN(V) || V <= 0 || rVals.length < 2 || rVals.length !== cirSimState.resistors.length) {
        if (svgEl) svgEl.innerHTML = '<div style="text-align:center; padding:16px; font-size:12.5px; color:var(--text-muted);">전원 V와 모든 저항에 0보다 큰 값을 입력하면 실시간 회로도가 표시됩니다.</div>';
        if (outEl) outEl.innerHTML = "";
        if (noteEl) noteEl.textContent = "";
        return;
      }

      const tabsHtml =
        '<div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:7px;">' +
          rVals.map((r, i) =>
            '<button type="button" class="sub-tab ' + (i === selIdx ? "active" : "") + '" style="padding:3px 9px; font-size:11.5px;" onclick="selectSimResistor(' + i + ')">R' + (i + 1) + ' (' + fmtNum(r) + 'Ω)</button>'
          ).join("") +
        '</div>';

      if (isSer) {
        const Rtot = rVals.reduce((a, b) => a + b, 0);
        const Itot = V / Rtot;
        const vList = rVals.map(r => V * (r / Rtot));
        const rSel = rVals[selIdx];
        const vSel = vList[selIdx];
        if (svgEl) svgEl.innerHTML = renderSeriesCircuitSvg(V, rVals, vList, Itot, selIdx);
        if (outEl) {
          outEl.innerHTML =
            '<div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:8px; font-size:12px;">' +
              '<span class="badge">총저항 R총 = <strong>' + fmtNum(Rtot) + ' Ω</strong></span>' +
              '<span class="badge blue">전체 전류 I = <strong>' + fmtNum(Itot) + ' A</strong></span>' +
              '<span class="badge green">검산: ' + vList.map(fmtNum).join("+") + '=' + fmtNum(V) + 'V ✅</span>' +
            '</div>' +
            tabsHtml +
            '<div style="background:var(--bg-elev); border:1px solid var(--border); border-left:3px solid var(--accent); border-radius:8px; padding:9px 11px; font-size:12.5px; line-height:1.65;">' +
              '<div><strong>🎯 R' + (selIdx + 1) + ' (' + fmtNum(rSel) + ' Ω) 상세 풀이</strong></div>' +
              '<div>① 총 합성저항: R총 = ' + rVals.map(fmtNum).join(' + ') + ' = <strong>' + fmtNum(Rtot) + ' Ω</strong></div>' +
              '<div>② 직렬 전류(동일): I' + (selIdx + 1) + ' = V / R총 = ' + fmtNum(V) + ' / ' + fmtNum(Rtot) + ' = <strong style="color:var(--blue);">' + fmtNum(Itot) + ' A</strong></div>' +
              '<div>③ 전압분배법칙: V' + (selIdx + 1) + ' = ' + fmtNum(V) + ' × (' + fmtNum(rSel) + ' / ' + fmtNum(Rtot) + ') = <strong style="color:var(--accent);">' + fmtNum(vSel) + ' V</strong></div>' +
            '</div>';
        }
        if (noteEl) noteEl.innerHTML = '💡 <strong>직렬 핵심:</strong> 저항을 추가할수록 총저항(<strong>' + fmtNum(Rtot) + 'Ω</strong>)↑ · 전류(<strong>' + fmtNum(Itot) + 'A</strong>)↓, 각 저항 크기에 비례해 전압이 나눠 걸립니다.';
      } else {
        const Rtot = 1 / rVals.reduce((a, r) => a + 1 / r, 0);
        const iList = rVals.map(r => V / r);
        const Itot = iList.reduce((a, b) => a + b, 0);
        const rSel = rVals[selIdx];
        const iSel = iList[selIdx];
        const twoParFormula = rVals.length === 2
          ? ' = ' + fmtNum(Itot) + ' × ' + fmtNum(rVals[1 - selIdx]) + '/(' + fmtNum(rVals[0]) + '+' + fmtNum(rVals[1]) + ')'
          : ' = ' + fmtNum(Itot) + ' × (' + fmtNum(Rtot) + '/' + fmtNum(rSel) + ')';
        if (svgEl) svgEl.innerHTML = renderParallelCircuitSvg(V, rVals, iList, Itot, selIdx);
        if (outEl) {
          outEl.innerHTML =
            '<div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:8px; font-size:12px;">' +
              '<span class="badge">총저항 R총 = <strong>' + fmtNum(Rtot) + ' Ω</strong></span>' +
              '<span class="badge blue">총 전류 I총 = <strong>' + fmtNum(Itot) + ' A</strong></span>' +
              '<span class="badge green">검산: ' + iList.map(fmtNum).join("+") + '=' + fmtNum(Itot) + 'A ✅</span>' +
            '</div>' +
            tabsHtml +
            '<div style="background:var(--bg-elev); border:1px solid var(--border); border-left:3px solid var(--green); border-radius:8px; padding:9px 11px; font-size:12.5px; line-height:1.65;">' +
              '<div><strong>🎯 R' + (selIdx + 1) + ' (' + fmtNum(rSel) + ' Ω) 상세 풀이</strong></div>' +
              '<div>① 총 합성저항: 1/R총 = ' + rVals.map(r => '1/' + fmtNum(r)).join(' + ') + ' → R총 = <strong>' + fmtNum(Rtot) + ' Ω</strong></div>' +
              '<div>② 병렬 전압(동일): V' + (selIdx + 1) + ' = 전원 전압 = <strong style="color:var(--accent);">' + fmtNum(V) + ' V</strong></div>' +
              '<div>③ 전류분배법칙: I' + (selIdx + 1) + ' = ' + fmtNum(V) + ' / ' + fmtNum(rSel) + twoParFormula + ' = <strong style="color:var(--green);">' + fmtNum(iSel) + ' A</strong></div>' +
            '</div>';
        }
        if (noteEl) noteEl.innerHTML = '💡 <strong>병렬 핵심:</strong> 저항을 추가할수록 총저항(<strong>' + fmtNum(Rtot) + 'Ω</strong>)↓ · 총전류(<strong>' + fmtNum(Itot) + 'A</strong>)↑, 저항이 작은 쪽으로 전류가 더 많이 흐릅니다.';
      }
    }

    /* ==================== PART 2 BLASTING PROCEDURE & EOD DISPOSAL METHODS ==================== */
    function renderPart2Blasting() {
      const box = document.getElementById("part2BlastingBox");
      if (!box) return;
      const bp = appData.part2Practical && appData.part2Practical.blastingProcedure;
      if (!bp) return;
      box.innerHTML =
        '<div class="law-box" style="border-left-color:var(--blue); margin-bottom:10px;">' +
          '<strong>🗣️ 전체 순서 한 줄 구술</strong>' +
          '<div style="font-size:13px; margin-top:4px; line-height:1.58; font-weight:700;">' + esc(bp.summaryOrder) + '</div>' +
        '</div>' +
        (bp.steps || []).map((s, idx) =>
          '<div class="law-box" style="padding:8px 11px; margin-bottom:7px; border-left-color:' + (idx === 9 ? "var(--red)" : idx === 6 || idx === 5 ? "var(--accent)" : "var(--green)") + ';">' +
            '<strong style="font-size:13px;">' + esc(s.step) + '</strong>' +
            '<div style="font-size:12.8px; margin-top:3px; line-height:1.55;">' + esc(s.text) + '</div>' +
          '</div>'
        ).join("");
    }

    function renderPart2PrimerSafety() {
      const box = document.getElementById("part2PrimerSafetyBox");
      if (!box) return;
      const ps = appData.part2Practical && appData.part2Practical.primerAndSafetyGuide;
      if (!ps) return;
      const sections = [
        { sec: ps.primerOutline, color: "var(--accent)" },
        { sec: ps.detcordOutline, color: "var(--blue)" },
        { sec: ps.detonatorResistance, color: "var(--green)" },
        { sec: ps.safetyRules, color: "var(--red)" }
      ].filter(x => x.sec);
      box.innerHTML = sections.map(x =>
        '<div class="law-box" style="border-left-color:' + x.color + '; margin-bottom:8px;">' +
          '<strong style="font-size:13.5px;">' + esc(x.sec.title) + '</strong>' +
          '<ul class="clean" style="font-size:12.8px; margin-top:5px; line-height:1.58;">' +
            (x.sec.items || []).map(it => '<li>' + esc(it) + '</li>').join("") +
          '</ul>' +
        '</div>'
      ).join("");
    }

    function renderPart2Disposal() {
      const box = document.getElementById("part2DisposalBox");
      if (!box) return;
      const dm = appData.part2Practical && appData.part2Practical.disposalMethods;
      if (!dm) return;
      const colors = ["var(--blue)", "var(--accent)", "var(--red)", "var(--green)"];
      box.innerHTML =
        '<div class="law-box" style="border-left-color:var(--border); margin-bottom:10px; font-size:13px; line-height:1.55;">' +
          esc(dm.intro) +
        '</div>' +
        '<div class="grid-2" style="margin-bottom:10px;">' +
          (dm.methods || []).map((m, idx) =>
            '<div class="law-box" style="border-left-color:' + (colors[idx] || "var(--blue)") + '; margin-bottom:0;">' +
              '<strong style="font-size:13.5px;">' + esc(m.name) + '</strong>' +
              '<div style="font-size:12.5px; margin-top:4px; color:var(--blue); font-weight:700; line-height:1.5;">📌 적용 요건: ' + esc(m.when) + '</div>' +
              '<div style="font-size:12.8px; margin-top:4px; line-height:1.55;">' + esc(m.desc) + '</div>' +
            '</div>'
          ).join("") +
        '</div>' +
        '<div class="law-box" style="border-left-color:var(--accent); margin-bottom:0;">' +
          '<strong>⚠️ 처리 시 핵심 고려사항 (현장 처리 vs 이동 처리)</strong>' +
          '<ul class="clean" style="font-size:12.8px; margin-top:5px;">' + (dm.considerations || []).map(c => '<li>' + esc(c) + '</li>').join("") + '</ul>' +
        '</div>';
    }

    function renderPart2Disruption() {
      const box = document.getElementById("part2DisruptionBox");
      if (!box) return;
      const dg = appData.part2Practical && appData.part2Practical.disruptionGuide;
      if (!dg) return;
      box.innerHTML =
        '<div class="grid-2" style="margin-bottom:10px;">' +
          (dg.classification || []).map((cl, idx) =>
            '<div class="law-box" style="margin-bottom:0; border-left-color:' + (idx === 0 ? "var(--accent)" : "var(--green)") + ';">' +
              '<strong>' + (idx === 0 ? "⚡ " : "🎯 ") + esc(cl.type) + '</strong>' +
              '<ul class="clean" style="font-size:13px; margin-top:5px;">' + (cl.when || []).map(w => '<li>' + esc(w) + '</li>').join("") + '</ul>' +
            '</div>'
          ).join("") +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="law-box" style="margin-bottom:0; border-left-color:var(--blue);">' +
            '<strong>🌊 다방향성(Omni) · 마하 스템(Mach-Stem) 원리 및 배치 개념</strong>' +
            '<ul class="clean" style="font-size:13px; margin-top:5px;">' + (dg.omniAndMachStem || []).map(x => '<li>' + esc(x) + '</li>').join("") + '</ul>' +
          '</div>' +
          '<div class="law-box" style="margin-bottom:0; border-left-color:var(--red);">' +
            '<strong>⚠️ 다방향성 운용 시 3대 고려사항</strong>' +
            '<ul class="clean" style="font-size:13px; margin-top:5px;">' + (dg.considerations || []).map(x => '<li>' + esc(x) + '</li>').join("") + '</ul>' +
          '</div>' +
        '</div>';
    }

    function openPart2NoteEditor() {
      openEditorForm("material");
      const catEl = document.getElementById("matCat");
      if (catEl) catEl.value = "2과정 실습·안전";
      const titleEl = document.getElementById("matTitle");
      if (titleEl) setTimeout(() => titleEl.focus(), 80);
    }

    function renderPart2MyNotes() {
      const box = document.getElementById("part2MyNotesBox");
      if (!box) return;
      const isPart2Cat = cat => cat === "2과정 실습·안전" || cat === "처리절차 구술";
      const combined = [
        ...(uiState.localMaterials || []).map((m, idx) => ({ ...m, _origin: "local", _idx: idx })),
        ...(appData.customMaterials || []).map((m, idx) => ({ ...m, _origin: "remote", _idx: idx }))
      ].filter(m => isPart2Cat(m.category));

      if (!combined.length) {
        box.innerHTML =
          '<div class="law-box" style="border-left-color:var(--border); color:var(--text-muted); font-size:13px;">' +
            '아직 등록된 2과정 개인 노트가 없습니다. 우측 상단 <strong>[➕ 2과정 노트 작성하기]</strong> 버튼을 눌러 교재 정리나 개인 암기 메모를 추가하시면 이곳과 휴대폰에서 바로 확인할 수 있습니다.' +
          '</div>';
        return;
      }

      box.innerHTML = combined.map(m =>
        '<div class="law-box" style="border-left-color:' + (m._origin === "local" ? "var(--green)" : "var(--accent)") + ';">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">' +
            '<div><span class="badge blue" style="margin-right:6px;">' + esc(m.category) + '</span><strong>' + esc(m.title) + '</strong></div>' +
            '<button type="button" class="btn btn-sm" style="padding:2px 8px; font-size:11.5px;" onclick="openTab(\\'sync-tab\\', \\'editorAnchor\\'); editCustomMaterial(\\'' + m._origin + '\\',' + m._idx + ')">✏️ 수정</button>' +
          '</div>' +
          (m.summary ? '<div style="font-size:13px; margin-top:5px; line-height:1.55;">' + esc(m.summary) + '</div>' : '') +
          ((m.points && m.points.length) ? '<ul class="clean" style="font-size:13px; margin-top:5px;">' + m.points.map(pt => '<li>' + esc(pt) + '</li>').join("") + '</ul>' : '') +
        '</div>'
      ).join("");
    }

    /* ==================== FLASHCARDS ==================== */
    let fcOrder = [];
    let fcIndex = 0;
    function getFilteredFlashcards() {
      const cat = document.getElementById("fcCategory").value;
      return cat === "all" ? fcOrder : fcOrder.filter(c => c.cat === cat);
    }
    function renderFlashcard() {
      const list = getFilteredFlashcards();
      if (list.length === 0) return;
      if (fcIndex >= list.length) fcIndex = 0;
      if (fcIndex < 0) fcIndex = list.length - 1;
      const card = list[fcIndex];
      document.getElementById("fcCard").classList.remove("revealed");
      document.getElementById("fcTag").textContent = card.cat;
      document.getElementById("fcCounter").textContent = (fcIndex + 1) + " / " + list.length;
      document.getElementById("fcQuestion").textContent = card.q;
      document.getElementById("fcAnswer").innerHTML = esc(card.a);
      const isMastered = !!uiState.mastered[card.id];
      document.getElementById("fcMasterBtn").textContent = isMastered ? "✅ 암기 완료 (해제)" : "⬜ 암기 완료";
      const allFc = getAllFlashcards();
      const totalMastered = allFc.filter(c => uiState.mastered[c.id]).length;
      document.getElementById("fcProgressBadge").textContent = "암기 " + totalMastered + " / " + allFc.length;
      document.getElementById("fcProgressBar").style.width = ((totalMastered / Math.max(1, allFc.length)) * 100) + "%";
    }
    function toggleFlashcardAnswer() { document.getElementById("fcCard").classList.toggle("revealed"); }
    function nextFlashcard() { fcIndex++; renderFlashcard(); }
    function prevFlashcard() { fcIndex--; renderFlashcard(); }
    function shuffleFlashcards() { fcOrder = [...getAllFlashcards()].sort(() => Math.random() - 0.5); fcIndex = 0; renderFlashcard(); }
    function toggleMastered() { const card = getFilteredFlashcards()[fcIndex]; if (!card) return; uiState.mastered[card.id] = !uiState.mastered[card.id]; saveUiState(); renderFlashcard(); }
    function resetMastered() { uiState.mastered = {}; saveUiState(); renderFlashcard(); }

    function renderQaList() {
      const cat = document.getElementById("fcCategory").value;
      const allFc = getAllFlashcards();
      const list = cat === "all" ? allFc : allFc.filter(c => c.cat === cat);
      document.getElementById("qaListCountBadge").textContent = list.length + "문항";
      document.getElementById("qaListContainer").innerHTML = list.map((fc, i) =>
        '<div class="qa-list-item searchable">' +
          '<div class="qa-list-q"><span class="badge" style="margin-right:6px;">' + esc(fc.cat) + '</span>Q' + (i + 1) + '. ' + esc(fc.q) + '</div>' +
          '<div class="qa-list-a">A. ' + esc(fc.a) + '</div>' +
        '</div>'
      ).join("");
    }

    /* ==================== GITHUB CLOUD SYNC ==================== */
    function getGhToken() { try { return localStorage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; } }
    function updateGhBadge() {
      const badge = document.getElementById("ghConnBadge");
      const token = getGhToken();
      const uploadBtn = document.getElementById("uploadLocalNotesBtn");
      if (token) {
        badge.textContent = "☁️ GitHub 동기화 연결됨";
        badge.className = "badge green";
        document.getElementById("ghTokenInput").value = token;
        if (uploadBtn) uploadBtn.style.display = (uiState.localMaterials && uiState.localMaterials.length > 0) ? "inline-flex" : "none";
      } else {
        badge.textContent = "💾 이 기기 바로 저장";
        badge.className = "badge green";
        if (uploadBtn) uploadBtn.style.display = "none";
      }
    }
    function showSyncStatus(msg, type) {
      const el = document.getElementById("syncStatusBox");
      if (el) {
        el.textContent = msg;
        el.className = "sync-status show " + (type || "info");
      }
      const inlineEl = document.getElementById("ghTokenStatus");
      if (inlineEl) {
        inlineEl.textContent = msg;
        inlineEl.className = "sync-status show " + (type || "info");
      }
    }

    async function saveGhToken() {
      const raw = document.getElementById("ghTokenInput").value || "";
      const val = raw.replace(/\\s+/g, "");
      if (!val) { showSyncStatus("토큰을 입력해 주세요.", "err"); return; }
      if (!/^(github_pat_|ghp_)/.test(val)) {
        showSyncStatus("⚠️ GitHub 토큰 형식이 아닙니다. (github_pat_ 또는 ghp_ 로 시작하는 문자열을 복사해 붙여넣어 주세요)", "err");
        return;
      }
      showSyncStatus("⏳ GitHub 저장소 연결 확인 중...", "info");
      try {
        const res = await fetch("https://api.github.com/repos/" + REPO_OWNER + "/" + REPO_NAME, {
          headers: { Authorization: "Bearer " + val, Accept: "application/vnd.github+json" }
        });
        if (res.status === 401) throw new Error("인증 실패 (HTTP 401) — 토큰이 만료되었거나 복사 중 일부가 빠졌습니다. 새 토큰을 발급해 주세요.");
        if (res.status === 403) throw new Error("권한 부족 (HTTP 403) — 토큰 생성 시 Repository permissions → Contents: Read and write를 설정해 주세요.");
        if (res.status === 404) throw new Error("저장소 접근 불가 (HTTP 404) — 토큰 생성 시 Only select repositories → eod-exam-prep을 선택해 주세요.");
        if (!res.ok) throw new Error("연결 실패 (HTTP " + res.status + ") — 잠시 후 다시 시도해 주세요.");
        const repoInfo = await res.json();
        if (repoInfo && repoInfo.permissions && repoInfo.permissions.push === false) {
          throw new Error("쓰기 권한 없음 — 토큰 권한에서 Contents: Read and write로 변경해 주세요.");
        }
        try {
          localStorage.setItem(TOKEN_KEY, val);
        } catch (se) {
          throw new Error("브라우저 저장 차단됨 — 아이폰 사파리 '개인정보 보호 브라우징(시크릿 모드)'을 끄고 일반 탭에서 이용해 주세요.");
        }
        document.getElementById("ghTokenInput").value = val;
        updateGhBadge();
        const okPull = await pullFromGitHub(false);
        if (okPull) {
          const noteCnt = (appData.customMaterials || []).length;
          showSyncStatus("✅ 연결 및 동기화 성공! (클라우드 노트 " + noteCnt + "건 불러옴) 이제 PC↔휴대폰 자동 동기화됩니다.", "ok");
        } else {
          showSyncStatus("✅ 토큰 연결 성공! 이제 저장 시 PC↔휴대폰 자동 동기화됩니다.", "ok");
        }
      } catch (err) {
        showSyncStatus("❌ " + err.message, "err");
      }
    }

    function clearGhToken() {
      try { localStorage.removeItem(TOKEN_KEY); } catch (e) {}
      document.getElementById("ghTokenInput").value = "";
      updateGhBadge();
      showSyncStatus("저장된 토큰을 삭제했습니다.", "info");
    }

    function utf8ToBase64(str) {
      const bytes = new TextEncoder().encode(str);
      let bin = "";
      bytes.forEach(b => bin += String.fromCharCode(b));
      return btoa(bin);
    }

    function base64ToUtf8(b64) {
      const bin = atob(b64.replace(/\\s/g, ""));
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      return new TextDecoder().decode(bytes);
    }

    async function pullFromGitHub(showFeedback) {
      const token = getGhToken();
      if (showFeedback) showSyncStatus("🔄 최신 데이터 불러오는 중...", "info");
      try {
        let loaded = null;
        if (token) {
          const res = await fetch("https://api.github.com/repos/" + REPO_OWNER + "/" + REPO_NAME + "/contents/" + DATA_FILE + "?t=" + Date.now(), {
            headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" }
          });
          if (!res.ok) {
            if (showFeedback) showSyncStatus("❌ 불러오기 실패 (HTTP " + res.status + ") — 토큰 권한(Contents: Read and write)을 확인해 주세요.", "err");
            return false;
          }
          const j = await res.json();
          loaded = JSON.parse(base64ToUtf8(j.content));
        } else if (location.protocol.startsWith("http")) {
          const res = await fetch("./" + DATA_FILE + "?t=" + Date.now());
          if (res.ok) loaded = await res.json();
        }
        if (loaded && loaded.meta) {
          appData = loaded;
          renderAll();
          updateGhBadge();
          if (showFeedback) {
            const cnt = (appData.customMaterials || []).length;
            showSyncStatus("✅ 최신 데이터 불러오기 완료! (클라우드 노트 " + cnt + "건)", "ok");
          }
          return true;
        }
        if (showFeedback) showSyncStatus("⚠️ 불러올 데이터가 없습니다.", "err");
        return false;
      } catch (e) {
        if (showFeedback) showSyncStatus("❌ 동기화 오류: " + (e.message || e), "err");
        return false;
      }
    }

    async function uploadLocalNotesToGitHub() {
      const locals = uiState.localMaterials || [];
      if (locals.length === 0) { showSyncStatus("올릴 로컬 노트가 없습니다.", "info"); return; }
      const merged = [...locals, ...(appData.customMaterials || [])];
      appData.customMaterials = merged;
      const ok = await pushContentJsonToGitHub("로컬 노트 " + locals.length + "건 클라우드 동기화");
      if (ok) {
        uiState.localMaterials = [];
        saveUiState();
        renderAll();
        updateGhBadge();
      }
    }

    async function pushContentJsonToGitHub(commitMsg) {
      const token = getGhToken();
      if (!token) {
        document.getElementById("ghConfigDetails").open = true;
        showSyncStatus("⚠️ 먼저 위 [🔑 GitHub 자동 저장 설정]에 토큰을 1회 입력해 주세요!", "err");
        return false;
      }
      showSyncStatus("☁️ GitHub에 저장 중... (잠시만 기다려 주세요)", "info");
      try {
        const apiUrl = "https://api.github.com/repos/" + REPO_OWNER + "/" + REPO_NAME + "/contents/" + DATA_FILE;
        const getRes = await fetch(apiUrl + "?t=" + Date.now(), {
          headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" }
        });
        if (!getRes.ok) throw new Error("기존 파일 조회 실패 (HTTP " + getRes.status + ")");
        const fileMeta = await getRes.json();

        appData.meta.updatedAt = new Date().toISOString().slice(0, 10);
        const contentStr = JSON.stringify(appData, null, 2);

        const putRes = await fetch(apiUrl, {
          method: "PUT",
          headers: {
            Authorization: "Bearer " + token,
            Accept: "application/vnd.github+json",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: commitMsg || "Update EOD study notes via web editor",
            content: utf8ToBase64(contentStr),
            sha: fileMeta.sha,
            branch: "main"
          })
        });
        if (!putRes.ok) {
          const errJson = await putRes.json().catch(() => ({}));
          throw new Error("저장 실패 (HTTP " + putRes.status + "): " + (errJson.message || "권한을 확인하세요."));
        }
        renderAll();
        showSyncStatus("✅ GitHub 저장 완료! 약 1분 뒤 웹페이지·Markdown·PDF가 자동 최신화됩니다.", "ok");
        return true;
      } catch (err) {
        showSyncStatus("❌ " + err.message, "err");
        return false;
      }
    }

    let editingTarget = null;

    function editCustomMaterial(origin, idx) {
      const list = origin === "local" ? (uiState.localMaterials || []) : (appData.customMaterials || []);
      const m = list[idx];
      if (!m) return;
      editingTarget = { origin, idx };
      switchEditorForm("material");
      const catEl = document.getElementById("matCat");
      if ([...catEl.options].some(o => o.value === m.category)) catEl.value = m.category;
      else catEl.value = "나만의 노트";
      document.getElementById("matTitle").value = m.title || "";
      document.getElementById("matSummary").value = m.summary || "";
      document.getElementById("matPoints").value = (m.points || []).join("\\n");
      document.getElementById("matSubmitBtn").textContent = "💾 수정 내용 저장";
      document.getElementById("matCancelEditBtn").style.display = "inline-flex";
      document.getElementById("editorAnchor").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function cancelEditMaterial() {
      editingTarget = null;
      document.getElementById("matTitle").value = "";
      document.getElementById("matSummary").value = "";
      document.getElementById("matPoints").value = "";
      document.getElementById("matSubmitBtn").textContent = "💾 노트 저장";
      document.getElementById("matCancelEditBtn").style.display = "none";
    }

    async function addMaterialAndSync() {
      const category = document.getElementById("matCat").value;
      const title = document.getElementById("matTitle").value.trim();
      const summary = document.getElementById("matSummary").value.trim();
      const pointsRaw = document.getElementById("matPoints").value.trim();
      if (!title) { showSyncStatus("제목을 입력해 주세요.", "err"); return; }
      const points = pointsRaw ? pointsRaw.split("\\n").map(s => s.trim()).filter(Boolean) : [];
      const today = new Date().toISOString().slice(0, 10);
      const token = getGhToken();

      // Edit existing note
      if (editingTarget) {
        if (editingTarget.origin === "local") {
          const prev = uiState.localMaterials[editingTarget.idx];
          uiState.localMaterials[editingTarget.idx] = { ...prev, category, title, summary, points, source: today };
          saveUiState();
          renderAll();
          cancelEditMaterial();
          showSyncStatus("✅ 이 기기에 수정 저장되었습니다!", "ok");
          return;
        }
        // Remote note edit
        if (!token) {
          // Clone edited version locally if no token
          uiState.localMaterials.unshift({ id: "lm_" + Date.now(), category, title, summary, points, source: today });
          saveUiState();
          renderAll();
          cancelEditMaterial();
          showSyncStatus("✅ 이 기기에 수정본이 저장되었습니다!", "ok");
          return;
        }
        const prev = { ...appData.customMaterials[editingTarget.idx] };
        appData.customMaterials[editingTarget.idx] = { ...prev, category, title, summary, points, source: today };
        const ok = await pushContentJsonToGitHub("Edit note: " + title);
        if (ok) cancelEditMaterial();
        else appData.customMaterials[editingTarget.idx] = prev;
        return;
      }

      // Add new note: if no GitHub token, save immediately to local device without error!
      const newNote = { id: "m_" + Date.now(), category, title, summary, points, source: today };
      if (!token) {
        uiState.localMaterials.unshift(newNote);
        saveUiState();
        renderAll();
        cancelEditMaterial();
        showSyncStatus("✅ 이 기기에 바로 저장되었습니다! (브라우저를 닫아도 유지됩니다)", "ok");
        return;
      }

      if (!appData.customMaterials) appData.customMaterials = [];
      appData.customMaterials.unshift(newNote);
      const ok = await pushContentJsonToGitHub("Add note: " + title);
      if (ok) cancelEditMaterial();
      else appData.customMaterials.shift();
    }

    async function deleteCustomMaterial(origin, idx) {
      if (!confirm("이 노트를 삭제할까요?")) return;
      if (origin === "local") {
        uiState.localMaterials.splice(idx, 1);
        saveUiState();
        renderAll();
        showSyncStatus("🗑️ 이 기기에서 삭제되었습니다.", "info");
        return;
      }
      if (!getGhToken()) {
        showSyncStatus("⚠️ GitHub에 저장된 공용 노트를 삭제하려면 토큰 설정 또는 AI에게 삭제 요청을 해주세요.", "err");
        return;
      }
      const removed = appData.customMaterials.splice(idx, 1)[0];
      const ok = await pushContentJsonToGitHub("Delete note: " + (removed ? removed.title : ""));
      if (!ok && removed) {
        appData.customMaterials.splice(idx, 0, removed);
        renderAll();
      }
    }

    async function addFlashcardAndSync() {
      const cat = document.getElementById("newFcCat").value;
      const q = document.getElementById("newFcQ").value.trim();
      const a = document.getElementById("newFcA").value.trim();
      if (!q || !a) { showSyncStatus("질문과 모범 답변을 모두 입력해 주세요.", "err"); return; }
      const item = { id: "fc_" + Date.now(), cat, q, a };
      if (!getGhToken()) {
        uiState.localFlashcards.push(item);
        saveUiState();
        renderAll();
        document.getElementById("newFcQ").value = "";
        document.getElementById("newFcA").value = "";
        showSyncStatus("✅ 구술 Q&A가 이 기기에 바로 추가되었습니다!", "ok");
        return;
      }
      appData.flashcards.push(item);
      const ok = await pushContentJsonToGitHub("Add Q&A flashcard: " + q.slice(0, 30));
      if (ok) {
        document.getElementById("newFcQ").value = "";
        document.getElementById("newFcA").value = "";
      } else {
        appData.flashcards.pop();
      }
    }

    async function addCaseAndSync() {
      const title = document.getElementById("caseTitle").value.trim();
      const meta = document.getElementById("caseMeta").value.trim();
      const region = document.getElementById("caseRegion").value;
      const explosive = document.getElementById("caseExplosive").value.trim();
      const initiation = document.getElementById("caseInitiation").value.trim();
      const characteristic = document.getElementById("caseChar").value.trim();
      const overview = document.getElementById("caseOverview").value.trim();
      const damage = document.getElementById("caseDamage").value.trim();
      const lessons = document.getElementById("caseLessons").value.trim();
      if (!title || !overview) { showSyncStatus("사건명과 발생 개요를 입력해 주세요.", "err"); return; }
      const newCase = { title, meta: meta || region, region, explosive, characteristic, initiation, overview, damage, lessons };
      if (!getGhToken()) {
        uiState.localCases.push(newCase);
        saveUiState();
        renderAll();
        ["caseTitle", "caseMeta", "caseExplosive", "caseInitiation", "caseChar", "caseOverview", "caseDamage", "caseLessons"].forEach(id => document.getElementById(id).value = "");
        showSyncStatus("✅ 사건 사례가 이 기기에 바로 추가되었습니다!", "ok");
        return;
      }
      appData.part1Background.cases.push(newCase);
      const ok = await pushContentJsonToGitHub("Add incident case: " + title);
      if (ok) {
        ["caseTitle", "caseMeta", "caseExplosive", "caseInitiation", "caseChar", "caseOverview", "caseDamage", "caseLessons"].forEach(id => document.getElementById(id).value = "");
      } else {
        appData.part1Background.cases.pop();
      }
    }

    function renderCustomMaterialsManageList() {
      const el = document.getElementById("customMaterialsManageList");
      const list = getAllMaterials();
      const badge = document.getElementById("customCountBadge");
      if (badge) badge.textContent = list.length + "건";
      if (list.length === 0) {
        el.innerHTML = '<div style="font-size:12.5px; color:var(--text-muted); padding:10px 0;">아직 작성된 나만의 노트가 없습니다. 왼쪽에서 바로 적고 [💾 노트 저장]을 눌러보세요!</div>';
        return;
      }
      el.innerHTML = list.map(m =>
        '<div class="note-item"><div class="note-header"><div><span class="badge">' + esc(m.category) + '</span> <span class="badge ' + (m._origin === "local" ? "blue" : "green") + '" style="margin-left:3px;">' + (m._origin === "local" ? "💾 이 기기" : "☁️ 동기화") + '</span> <strong style="margin-left:4px;">' + esc(m.title) + '</strong></div><div style="display:flex; gap:5px;"><button class="btn btn-sm" onclick="editCustomMaterial(\\'' + m._origin + '\\', ' + m._idx + ')">✏️ 수정</button><button class="btn btn-sm btn-danger" onclick="deleteCustomMaterial(\\'' + m._origin + '\\', ' + m._idx + ')">삭제</button></div></div>' +
        (m.summary ? '<div class="note-body" style="color:var(--text-muted); margin-bottom:4px;">' + esc(m.summary) + '</div>' : '') +
        (m.points && m.points.length ? '<ul class="clean" style="font-size:12.5px;">' + m.points.map(p => '<li>' + esc(p) + '</li>').join("") + '</ul>' : '') +
        '</div>'
      ).join("");
    }

    /* ==================== EXPLOSIVE TERM HOVER / TOUCH POPOVER ==================== */
    let expAliasMap = [];
    let expHideTimer = null;
    let activeTermEl = null;

    function buildExpAliasMap() {
      const specs = (appData.part1Explosives && appData.part1Explosives.explosiveSpecs) || [];
      const pairs = [];
      specs.forEach((sp, idx) => {
        (sp.aliases || [sp.name]).forEach(alias => {
          if (alias && alias.trim()) pairs.push({ alias: alias.trim(), idx });
        });
      });
      // Longest alias first so "니트로글리세린(NG)" matches before "니트로글리세린"
      pairs.sort((a, b) => b.alias.length - a.alias.length);
      expAliasMap = pairs;
    }

    function escapeRegExp(s) {
      return s.replace(/[.*+?^$()|[\\]\\\\]/g, "\\\\$&");
    }

    function enhanceExplosiveTerms() {
      buildExpAliasMap();
      if (expAliasMap.length === 0) return;
      const root = document.getElementById("part1-exp");
      if (!root) return;

      const pattern = new RegExp("(" + expAliasMap.map(p => escapeRegExp(p.alias)).join("|") + ")", "g");
      const aliasToIdx = {};
      expAliasMap.forEach(p => { aliasToIdx[p.alias] = p.idx; });

      const targets = root.querySelectorAll("table.tb-table td");
      targets.forEach(td => {
        if (td.dataset.expEnhanced === "1") return;
        const walker = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
        const textNodes = [];
        let node;
        while ((node = walker.nextNode())) {
          if (!node.parentElement || node.parentElement.closest(".exp-term")) continue;
          if (pattern.test(node.nodeValue)) {
            textNodes.push(node);
          }
          pattern.lastIndex = 0;
        }
        textNodes.forEach(tn => {
          const text = tn.nodeValue;
          const frag = document.createDocumentFragment();
          let lastIdx = 0;
          pattern.lastIndex = 0;
          let m;
          while ((m = pattern.exec(text)) !== null) {
            if (m.index > lastIdx) {
              frag.appendChild(document.createTextNode(text.slice(lastIdx, m.index)));
            }
            const span = document.createElement("span");
            span.className = "exp-term";
            span.textContent = m[0];
            span.dataset.specIdx = String(aliasToIdx[m[0]]);
            frag.appendChild(span);
            lastIdx = pattern.lastIndex;
          }
          if (lastIdx < text.length) {
            frag.appendChild(document.createTextNode(text.slice(lastIdx)));
          }
          tn.parentNode.replaceChild(frag, tn);
        });
        td.dataset.expEnhanced = "1";
      });
    }

    function showExpPopover(termEl) {
      const specs = (appData.part1Explosives && appData.part1Explosives.explosiveSpecs) || [];
      const idx = parseInt(termEl.dataset.specIdx, 10);
      const sp = specs[idx];
      if (!sp) return;

      if (expHideTimer) { clearTimeout(expHideTimer); expHideTimer = null; }
      if (activeTermEl && activeTermEl !== termEl) activeTermEl.classList.remove("active-term");
      activeTermEl = termEl;
      termEl.classList.add("active-term");

      const pop = document.getElementById("expPopover");
      const traitsHtml = (sp.traits || []).map(t => "<li>" + esc(t) + "</li>").join("");
      const usageHtml = sp.usage
        ? '<div style="background:var(--blue-soft); border:1px solid rgba(56,189,248,0.45); border-left:3.5px solid var(--blue); border-radius:7px; padding:6px 9px; margin:7px 0; font-size:12px; font-weight:700; color:var(--blue); line-height:1.45;">🎯 주요 용도: <span style="color:var(--text); font-weight:600;">' + esc(sp.usage) + '</span></div>'
        : '';
      pop.innerHTML =
        '<div class="exp-pop-head">' +
          '<div>' +
            '<div class="exp-pop-title">' + esc(sp.name) + ' <span class="badge" style="margin-left:4px; vertical-align:middle;">' + esc(sp.category) + '</span></div>' +
            '<div class="exp-pop-formula">' + esc(sp.formula) + '</div>' +
          '</div>' +
          '<button class="exp-pop-close" onclick="hideExpPopover(true)" title="닫기">✕</button>' +
        '</div>' +
        usageHtml +
        '<div class="exp-spec-grid">' +
          '<div class="exp-spec-cell"><span class="exp-spec-lbl">형상</span><div class="exp-spec-val">' + esc(sp.form) + '</div></div>' +
          '<div class="exp-spec-cell"><span class="exp-spec-lbl">폭속</span><div class="exp-spec-val">' + esc(sp.vod) + '</div></div>' +
          '<div class="exp-spec-cell"><span class="exp-spec-lbl">발화점</span><div class="exp-spec-val">' + esc(sp.ignition) + '</div></div>' +
          '<div class="exp-spec-cell"><span class="exp-spec-lbl">응고점 / 융점</span><div class="exp-spec-val">' + esc(sp.freezing) + '</div></div>' +
          '<div class="exp-spec-cell"><span class="exp-spec-lbl">💥 위력계수 (RE · TNT=1.00)</span><div class="exp-spec-val" style="color:var(--accent); font-weight:800;">' + esc(sp.re || "-") + '</div></div>' +
          '<div class="exp-spec-cell"><span class="exp-spec-lbl">💨 폭발 시 연기 색</span><div class="exp-spec-val">' + esc(sp.smoke || "-") + '</div></div>' +
        '</div>' +
        '<div class="exp-traits-box"><strong>주요 특성 (흡습성 · 내수성 · 감도 등)</strong><ul>' + traitsHtml + '</ul></div>';

      pop.classList.add("show");
      pop.setAttribute("aria-hidden", "false");

      // Smart positioning inside viewport
      const rect = termEl.getBoundingClientRect();
      const popRect = pop.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 10;

      let left = rect.left;
      if (left + popRect.width > vw - margin) left = vw - popRect.width - margin;
      if (left < margin) left = margin;

      let top = rect.bottom + 8;
      if (top + popRect.height > vh - margin) {
        top = rect.top - popRect.height - 8;
      }
      if (top < margin) top = Math.max(margin, (vh - popRect.height) / 2);

      pop.style.left = left + "px";
      pop.style.top = top + "px";
    }

    function hideExpPopover(immediate) {
      const doHide = () => {
        const pop = document.getElementById("expPopover");
        pop.classList.remove("show");
        pop.setAttribute("aria-hidden", "true");
        if (activeTermEl) { activeTermEl.classList.remove("active-term"); activeTermEl = null; }
      };
      if (immediate) {
        if (expHideTimer) { clearTimeout(expHideTimer); expHideTimer = null; }
        doHide();
      } else {
        expHideTimer = setTimeout(doHide, 180);
      }
    }

    document.addEventListener("click", e => {
      const term = e.target.closest && e.target.closest(".exp-term");
      if (term && term.dataset.specIdx !== undefined) {
        e.stopPropagation();
        if (activeTermEl === term) {
          hideExpPopover(true);
        } else {
          showExpPopover(term);
        }
        return;
      }
      if (!e.target.closest || !e.target.closest("#expPopover")) {
        hideExpPopover(true);
      }
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && activeTermEl) hideExpPopover(true);
    });

    window.addEventListener("scroll", () => {
      if (activeTermEl) hideExpPopover(true);
    }, { passive: true });

    /* ==================== 4-BAND RESISTOR COLOR READER ==================== */
    const RB_COLORS = [
      { n: "검", hex: "#111827" },
      { n: "갈", hex: "#78350f" },
      { n: "빨", hex: "#dc2626" },
      { n: "주", hex: "#f97316" },
      { n: "노", hex: "#facc15" },
      { n: "초", hex: "#16a34a" },
      { n: "파", hex: "#2563eb" },
      { n: "보", hex: "#7c3aed" },
      { n: "회", hex: "#64748b" },
      { n: "흰", hex: "#f8fafc" }
    ];

    function setColorPreset(b1, b2, b3, b4) {
      const e1 = document.getElementById("rb1");
      const e2 = document.getElementById("rb2");
      const e3 = document.getElementById("rb3");
      const e4 = document.getElementById("rb4");
      if (e1) e1.value = String(b1);
      if (e2) e2.value = String(b2);
      if (e3) e3.value = String(b3);
      if (e4) e4.value = String(b4);
      renderColorBandCalc();
    }

    function fmtOhm(val) {
      if (val >= 1000000) return (val / 1000000).toFixed(val % 1000000 === 0 ? 0 : 2).replace(/\\.?0+$/, "") + " MΩ";
      if (val >= 1000) return (val / 1000).toFixed(val % 1000 === 0 ? 0 : 2).replace(/\\.?0+$/, "") + " kΩ";
      return val + " Ω";
    }

    function renderColorBandCalc() {
      const box = document.getElementById("rbOutBox");
      if (!box) return;
      const d1 = parseInt(document.getElementById("rb1").value, 10) || 0;
      const d2 = parseInt(document.getElementById("rb2").value, 10) || 0;
      const d3 = parseInt(document.getElementById("rb3").value, 10) || 0;
      const tol = parseInt(document.getElementById("rb4").value, 10) || 5;
      const base = d1 * 10 + d2;
      const mult = Math.pow(10, d3);
      const ohms = base * mult;
      const c1 = RB_COLORS[d1] || RB_COLORS[1];
      const c2 = RB_COLORS[d2] || RB_COLORS[0];
      const c3 = RB_COLORS[d3] || RB_COLORS[2];
      const c4Hex = tol === 5 ? "#d97706" : "#cbd5e1";
      const c4Name = tol === 5 ? "금" : "은";

      const svg =
        '<svg viewBox="0 0 180 56" width="150" height="48" style="flex:0 0 auto; display:block;" xmlns="http://www.w3.org/2000/svg">' +
          '<line x1="4" y1="28" x2="36" y2="28" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>' +
          '<line x1="144" y1="28" x2="176" y2="28" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>' +
          '<rect x="34" y="10" width="112" height="36" rx="14" fill="#e2c799" stroke="#a16207" stroke-width="2"/>' +
          '<rect x="50" y="11" width="11" height="34" fill="' + c1.hex + '" stroke="rgba(0,0,0,0.25)" stroke-width="0.6"/>' +
          '<rect x="70" y="11" width="11" height="34" fill="' + c2.hex + '" stroke="rgba(0,0,0,0.25)" stroke-width="0.6"/>' +
          '<rect x="90" y="11" width="11" height="34" fill="' + c3.hex + '" stroke="rgba(0,0,0,0.25)" stroke-width="0.6"/>' +
          '<rect x="120" y="11" width="10" height="34" fill="' + c4Hex + '" stroke="rgba(0,0,0,0.25)" stroke-width="0.6"/>' +
        '</svg>';

      box.innerHTML =
        svg +
        '<div style="flex:1; min-width:0; line-height:1.45;">' +
          '<div style="font-size:15px; font-weight:900; color:var(--accent);">' + fmtOhm(ohms) + ' <span style="font-size:12px; color:var(--text-muted); font-weight:700;">±' + tol + '%</span></div>' +
          '<div style="font-size:11.5px; color:var(--text-muted);">' + c1.n + '(' + d1 + ')·' + c2.n + '(' + d2 + ')·' + c3.n + '(×10<sup>' + d3 + '</sup>)·' + c4Name + ' = <strong>' + ohms.toLocaleString("ko-KR") + ' Ω</strong></div>' +
        '</div>';
    }

    /* ==================== INIT ==================== */
    updateGhBadge();
    renderAll();
    enhanceExplosiveTerms();
    calcResistors();
    pullFromGitHub();
  </script>
</body>
</html>`;
}

/* ==================== 4. RENDER PDF VIA CHROME / EDGE (WINDOWS & LINUX) ==================== */
function findBrowser() {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser"
  ];
  return candidates.find(p => fs.existsSync(p));
}

function buildPdf() {
  const browser = findBrowser();
  if (!browser) {
    console.warn("WARN: Chrome/Edge not found; skipped PDF export.");
    return false;
  }
  const fileUrl =
    process.platform === "win32"
      ? "file:///" + PRINT_HTML_PATH.replace(/\\/g, "/")
      : "file://" + PRINT_HTML_PATH;
  const profileDir = path.join(os.tmpdir(), "eod_pdf_profile");
  const args = [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--no-pdf-header-footer",
    `--user-data-dir=${profileDir}`,
    `--print-to-pdf=${PDF_PATH}`,
    fileUrl
  ];
  try {
    execFileSync(browser, args, { stdio: "pipe", timeout: 45000 });
    return fs.existsSync(PDF_PATH) && fs.statSync(PDF_PATH).size > 0;
  } catch (err) {
    const fallbackArgs = args.map(a => (a === "--headless=new" ? "--headless" : a));
    execFileSync(browser, fallbackArgs, { stdio: "pipe", timeout: 45000 });
    return fs.existsSync(PDF_PATH) && fs.statSync(PDF_PATH).size > 0;
  }
}

/* ==================== RUN ALL ==================== */
fs.writeFileSync(MD_PATH, buildMarkdown(data), "utf8");
fs.writeFileSync(PRINT_HTML_PATH, buildPrintHtml(data), "utf8");
fs.writeFileSync(WEB_HTML_PATH, buildWebHtml(data), "utf8");
console.log("OK: Markdown, Print HTML, Interactive Web HTML generated.");

try {
  const ok = buildPdf();
  if (ok) {
    const sizeKb = (fs.statSync(PDF_PATH).size / 1024).toFixed(1);
    console.log(`OK: PDF generated (${sizeKb} KB) -> ${PDF_PATH}`);
  } else {
    console.log("WARN: PDF not generated.");
  }
} catch (err) {
  console.error("PDF_ERROR:", err.message);
  process.exitCode = 1;
}
