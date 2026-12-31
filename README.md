# miraian-guide

未来庵（MIRAI-AN）へのアクセスガイドページ。ミラツクの未来学研究の拠点・未来庵への行き方（住所・所要時間・OpenStreetMap 実データの道順地図・Google マップ・バスとお車・写真）と、未来庵の紹介・未来学入門講座の案内を1ページにまとめた静的サイト。

## 公開URL

https://miraian.emerging-future.org

GitHub Pages（`main` ブランチのルート）で公開している。push すると公開が更新される。

## ★2027-01-01 からの作り（先に読む）

公開中の `index.html` と `a6/` は、`~/projects/apps/miratuku-ci` の `src/a6.py` → `src/publish6.py` が作る生成物。
**`python3 tools/build_index.py` を回すと、前のデザインの頁に戻る。** 事実を直すときは miratuku-ci 側で直し、`out/publish/miraian/` をここへ写す。
前の頁に戻すときは `git revert`（2027-01-01 のコミット1つ）。下の「作り直し」は前のデザインの手順で、地図のデータと写真の作り方は今も参考になる。

## 事実の正本

ページに書く事実（住所・座標・所要時間・バス系統・ロゴの扱い）は **`docs/FACTS.md`** だけから取る。ここに無い事実を足さない。
事実を変えたら、`docs/FACTS.md` → `tools/index.template.html`（本文・所要時間の帯・地図の横の一覧・JSON-LD・meta description）→ `llms.txt` → 本 README の順で揃え、`python3 tools/build_index.py` で `index.html` を作り直す。

## ファイル構成

```
miraian-guide/
├── index.html                 ページ本体（生成物。tools/build_index.py が作る。直接編集しない）
├── docs/FACTS.md              事実の正本
├── tools/
│   ├── index.template.html    ページの原稿（CSS と JS を内包。{{MAP_SVG}} に地図が入る）
│   ├── build_index.py         template + route-map.svg → index.html
│   ├── map/
│   │   ├── build_map.py       OpenStreetMap データから道順地図 SVG を生成（道路・経路・ピンの座標はここが正本）
│   │   ├── data/osm.json      Overpass 抽出（© OpenStreetMap contributors, ODbL）
│   │   └── out/route-map.svg  生成された地図（1000x653）／ route.json（距離）
│   ├── og.html                共有用画像の元
│   └── photos/
│       ├── fetch_drive.py     Google Drive の写真フォルダから一覧と縮小版を取得（取得物はリポジトリの外に置く）
│       ├── contact_sheet.py   全写真の一覧シート（選定用）
│       ├── selection.json     掲載する写真の正本（区分・キャプション・代替テキスト・Drive の出所）
│       ├── build_photos.py    selection.json → assets/photos/*.webp ＋ ギャラリーの HTML 断片
│       ├── test_gallery.py    絞り込み・拡大表示・到着の目印の動作確認（Playwright）
│       └── out/               生成物（manifest.json / gallery.html / counts.json）
├── assets/
│   ├── photos/                    掲載写真（WebP。build_photos.py の生成物。直接編集しない）
│   ├── miratuku-logo-h.png        正規ロゴ 横型（ヘッダー・フッター用。NOSIGNER 2011）
│   ├── miratuku-logo-h-white.png  同 白抜き（暗い地の上のヘッダー用）
│   ├── miratuku-mark.png / miratuku-logo.png / apple-touch-icon.png
│   └── og-access.png          共有用画像（1200x630）
├── robots.txt / sitemap.xml / llms.txt
├── favicon.ico
└── CNAME
```

## 作り直し

```bash
python3 tools/map/build_map.py     # 地図を作り直す（OSM データから）
python3 tools/photos/build_photos.py <縮小版の置き場>   # 写真を作り直す（selection.json を変えたとき）
python3 tools/photos/build_photos.py --markup-only     # 画像はそのままで、ギャラリーの断片と枚数だけ作り直す（"mosaic" を変えたときなど）
python3 tools/build_index.py       # index.html を組み直す
python3 tools/photos/test_gallery.py http://127.0.0.1:<port>/   # 動作確認（リポジトリ直下を http.server で配信してから）
```

### 写真を差し替える・増やす

写真の元は Google Drive「未来庵」フォルダ（`1eSAIicK6Yal-XAItXnDmEc8I2E-lPJzb`。esse.miratuku@gmail.com で閲覧）。

1. `python3 -I tools/photos/fetch_drive.py list <一覧.json>` で一覧を作り、`fetch <一覧.json> <置き場> 2400` で縮小版を取る。元写真には1枚100MB級の PNG があるため Drive の縮小版を使い、縮小版の無いものだけ元を取得してその場で縮小・削除する
2. `contact_sheet.py` で一覧シートを作り、`selection.json` に載せる写真を足す。★`drive_id` は一覧から引く（手で打たない。初回は手打ちの40件中38件が誤っていた）
3. `build_photos.py` → `build_index.py` → `test_gallery.py`

★人が写っている写真と、竣工時の書籍・雑誌のスキャンは、本人の了承と権利が確認できるまで載せない（2026-11-07 の選定で除外）。

## デザイン（v3・2026-11-04）

- ミラツク正式CI（NOSIGNER 2011）。Web アクセント #783C28、地 #FAF8F5、文字 #2A211C（2026-11-07 にトークン正本 miratuku-earth の `--ink` へ揃えた。CI の手引き ci-check.md は文字を #1a1a1a と書いており、正本どうしで値が違う。どちらを正とするかは西村さんの確認事項）。赤白CI（#CC1400）は使わない
- 地図の配色: 経路・停留所の印・ピン・方位記号は CI 12色（#783C28・#B07256・#DC8766・#966D5E）。★地の色（背景 #F6F1EA・森 #E9E3D3・大学構内 #EFE6D8／縁 #E2D6C4・神社 #E6DCC9・水面 #D9E2E0・川 #CFDCDA・道路 #FFFDF9）と地名の文字色（#6B5A50・#5B4A3F〔正本の `--ink-cite`〕・川の名 #4A5F5C）は **12色の外**にある。地図の地を淡く沈めるために置いた局所の値で、`:root` の `--map-*` にまとめてある。停留所に触れたときの濃い色 #5E2E1E（`--accent-deep`。正本 miratuku-earth の値）も12色の外
- 地図の文字: 地図は幅 1000 の座標で描き、画面に合わせて縮むので、そのままでは広い画面で文字が 6.5〜8.4px になっていた（2026-11-07 の採点）。地名・停留所の印・ピンは `build_map.py` が `<g class="m-k">` で包み、CSS の `--map-k` で「アンカー点を中心に」拡大する（道路・経路・縮尺の棒は拡大しない）。`--map-k` は画面幅の帯ごとに、帯の中で地図が最も狭くなる幅で最小の文字（11）が 11px 以上になる値にしてある（601〜759px と 881〜1039px は 2、760〜880px は 1.57、1040〜1199px は 1.68、1200px 以上は 1.51）。600px 以下は地図を等倍（横スクロール）で出すので 1。レイアウトの段組みが変わったら、この値を測り直す
- 地図データの帰属表示（© OpenStreetMap contributors・ODbL）は地図の中に描かず、地図の下の説明文とフッターに HTML の文字（12px）で出す。地図の中に置くと地図と一緒に縮み、読めなくなるため
- ページ内リンクの停止位置: `html` の `scroll-padding-top`（上部バーの高さ＋8px）1か所だけで決める。各要素に `scroll-margin-top` を足さない（足すと加算されて停止位置が 72／144／152px にばらついていた。2026-11-07 是正）。スマートフォンの画面下の操作バーには `scroll-padding-bottom` で避ける
- ロゴは正規ファイルから書き出した PNG をそのまま使う。生成・描き直し・色替え・種や渦の図柄の自作はしない
- 書体は姉妹ページ `miraian-lp`（journal.emerging-future.org/miraian/）と同じ Zen Kaku Gothic New / Archivo / IBM Plex Mono
- 構成（v5・2026-11-07 組み替え）: ヒーロー（庭の写真＋所在地カード。据え置き）→ 出発地の選択（出町柳駅から徒歩／京都駅から市バス／出町柳駅前から市バス／お車 の4つ。各カードが該当箇所へ飛ぶ。下に「どの電車・バスの道も今出川通の京大農学部前を通る」合流点の1文）→ 01 京大農学部前まで（出町柳駅から歩く: OSM 地図＋手順1-2 ／ 市バスで、お車で）→ 02 最後の約300m（手順3-4＋到着の目印 門・石畳の小径・玄関先の3枚を順に＋Google マップ）→ 03 未来庵について（明るい地。旧導入の位置づけ文を統合）＋写真ギャラリー38枚（見出し「積み上げられてきた庭と共に、」は FACTS の指定）→ 04 未来学入門講座（暗面はここだけ）→ フッター。スマートフォンではヒーローを過ぎると画面下に「住所をコピー」「経路を調べる」の操作バーが出る
- 旧 id（#route #ways #map #photos #about #course）は外部からの直リンクのために残している。新しい id は #from #walk #bus-kyoto #bus-demachi #car #arrive。到着の目印は selection.json の "mosaic"（3枚）で、ギャラリーには重ねない
- v4 までの構成（2026-11-04）: ヒーロー → 導入（位置づけ＋所要時間3項目）→ 01 道順 → 02 バス・お車 → 03 写真 → 04 未来庵について（暗面）→ 05 講座（暗面）。到着の目印が手順4から離れていたことと、バスの人が最後の区間を読めない構造だったことを理由に組み替えた（build-record 2026-11-07）
- 暗い地（04 講座）では #783C28 が読めないため、申込ボタンを CI のベージュ（#F2C792）、副題とラベルを橙（#F0A671）にしている。用途はこの暗い地の上に限る（明るい地の主役は #783C28 だけ）
- 余白・寸法・色は `:root` のトークン（`--space-*` `--fs-*` ほか）から引く。純黒・イタリックは使わない。文字のコントラストは WCAG AA 以上。写真の上の文字には暗い下地を敷く。prefers-reduced-motion で動きを止める。★そのとき動きだけでなく、紙目（ページ全体に乗せたノイズの質感）・ピンの脈動・ヒーローの「Scroll」の合図も消える（視差・入場・地図の線の描画・写真の切替の動きも止まり、最初から最終の状態で出る）
- 390px 幅でもページ内ナビ（横スクロール）を残す。CDN 画像は 2x の srcset を持つ
- ギャラリーは 1100px 以上で5列、760px 以下では最初の12枚だけを出し「残りN枚を表示する」で開く（絞り込みで折りたたみに戻る。折りたたんだ写真は拡大表示の前後送りにも入らない）。到着の目印3枚は番号つきで、門を大きく、小径と玄関先を右に積む

### 版面の選択（preset）と根拠（2026-11-07）

トークン正本 `~/projects/research/miratuku-design-system/ds/tokens.css` の `[data-preset="miratuku-earth"]`（基底の `:root` の上に重ねたもの）を系譜とする。自己完結の HTML なので tokens.css は読み込まず、値を `:root` に写している。選んだ理由を軸ごとに1行で書く。

- 名義: NPO法人ミラツクの法人面 → ミラツク正式CI（基調ブラウン #783C28・地 #FAF8F5）。esse-sense の赤白CIではない
- 読者: 講座の参加者・来訪者が、京都の住宅地にある家へ初めて向かう。多くはスマートフォンで、歩きながら読む
- 媒体: 1枚の長い Web ページ。スマートフォンが先。道中で読み返し、紙にも印刷できる
- 調子: 静かな編集的な版面と暖かいアースカラー。姉妹ページ miraian-lp と同じ顔。製品面の暗い版面ではない
- 選んだ preset: miratuku-earth。tokens.css の preset のうち、ミラツク法人面のために作られたものはこれだけ（museum-editorial・warm-editorial は赤白CIの版面、compact は密度の高い管理画面用）

写したトークンの扱い（`:root` のコメントに同じことを書いてある）:
- 正本の値のまま写したもの: `--paper` `--ink` `--ink-soft` `--ink-cite` `--rule` `--accent` `--accent-deep` `--fs-h2` `--tracking-label` `--tracking-head` `--lh-body` `--space-2/3/4/6/8` `--measure`（64ch）`--radius-sm` `--ease` `--dur-fast`
- 正本に無い段を足したもの: `--space-5`（32px）`--space-7`（64px）`--space-10`（96px）。正本の並びの順を崩さない
- 正本の値を採れず、名前を変えて局所の値にしたもの（同じ名前で違う値を持たない）: `--ink-mute-aa` #6E675D（正本の `--ink-mute` #8A7868 は地の上で 3.99:1 で、このページの 11〜13px の注記に使うと AA に届かない）／`--side-guide` clamp(20px,5.5vw,72px)（正本の `--side` を 390px で試すと本文の幅が 326px になり、所在地カードの「住所をコピー」「経路を調べる」が2段に割れる）／`--fs-hero`（写真の上に置く施設名。正本の `--fs-h1` は文書の見出しの寸法）／`--fs-numeral`（輪郭だけの装飾の節番号）／`--space-gap-min` 40px（32 と 48 の間に正本の段が無い。スマートフォンでの区画の間の下限）

### 動きと質感（2026-11-07・MID-DB に接地）

- 動きの値は `:root` の `--ease`（既定）・`--ease-in`（入場 = 強い減速）・`--ease-exit`（退場 = 加速）・`--dur-*`・`--stagger` から引く。接地した MID-DB の行: design_rule 1/2（モーダルの入退場 250-300ms / 150-200ms）・5/6（hover 150-200ms・押下 100ms）・7（一覧の順次表示 60-100ms ずつ）・15（スクロールでの表示）・30（LQIP → 本画像）・64/85（reduced-motion では視差を最初に止める）、case_rule 5（ease-out を既定）・15（stagger 100-200ms）、decision_rule 1/2/6/9（入場・退場・CSS scroll-driven・前庭障害への配慮）、concept 80/81（間・序破急）・160/161（視野中央 70-200ms・周辺 300-700ms）
- ヒーローは序破急で入る（座標行 → 見出しが幕の下から上がり英字の字間が締まる → リード → 所在地カード。写真は 2.4 秒かけて落ち着く）。すべてのキーフレームは `from` でだけ透明にしてあるので、動きを止めた環境（prefers-reduced-motion・印刷・CSS アニメーション非対応）では文字が最初から見える
- 現れ方は3種（`.rv` 浮上 / `.rv.rl` 罫が左から伸びる / `.rv.ri` 写真と地図が上から開く）。兄弟は `--i` で 90ms ずつずらす。JS が無い環境と IntersectionObserver が無い環境ではすべて最初から表示、印刷時も全部出す。時間で全部を出す処理は置いていない（スクロール前に地図の経路が画面外で描き終わってしまうため、2026-11-07 に外した）
- スクロール駆動（`@supports(animation-timeline:scroll())` かつ reduced-motion でないときだけ）: ヒーローの視差・モザイク写真の奥行き・上部バーの読了線
- 道順の地図は画面に入ったときに線を描き、停留所の印が線の到達に合わせて順に現れる（`.routemap.go`）
- 拡大表示は `@starting-style` と `transition-behavior: allow-discrete` で開閉を CSS だけで動かし（スクリプトから見た `dialog.open` は即時）、写真の切替は2層のクロスフェード
- 質感: 紙目（SVG ノイズを乗算・760px 以下では切る）、索引列と本文の間の縦罫、輪郭だけの大きな節番号（装飾・aria-hidden）、暗面の右上の淡い暖色

## SEO

- title / description / canonical / OGP / Twitter カード / geo メタ
- 構造化データ（JSON-LD）: NGO・Place（住所・座標・地図）・WebPage・BreadcrumbList
- robots.txt・sitemap.xml・llms.txt
- 構造化データに講座のワークショップ回（Event・会場は未来庵）を載せている。★期が変わったら、バナーの日程と一緒に Event も直す（終わった回を残さない）
- sitemap.xml の lastmod は、ページの中身を実際に変えたときだけ更新する（中身を変えずに日付だけ上げない）
- GitHub Pages の「Enforce HTTPS」を有効にしている（http は https へ 301 で移る。2026-11-07）
- title は検索結果で切れにくい長さにし、施設名「未来庵」を先頭に置く

## 共有用画像の作り直し

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
  --window-size=1200,630 --virtual-time-budget=6000 \
  --screenshot=assets/og-access.png "file://$PWD/tools/og.html"
```

## 注意事項

- 写真は、★**ヒーローの1枚を除いて**自前の `assets/photos/`（2026-11-07 に Spacemarket CDN への直リンク4枚から移行）。正本は `tools/photos/selection.json`。★ヒーローの庭の写真だけは今も Spacemarket の CDN（`cdnspacemarket.com`）から読み込み、`<head>` で preconnect と preload をしている（西村さんの指示で据え置き。2026-11-07）。CDN 側で写真が消えたり URL が変わったりするとヒーローが空になるので、差し替えるときは `assets/photos/` に置いて preload も書き換える
- 所要時間（出町柳駅から徒歩約18分・京大農学部前から徒歩約5分・京都駅から市バス7系統で約35分の目安 ほか）は `docs/FACTS.md` が正本。ページ側には同じ値が ヒーローのカード・帯・道順の手順・バスの節・地図の横の一覧・JSON-LD・meta description に出ている
