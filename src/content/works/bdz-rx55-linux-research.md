---
title: 16年前のブルーレイレコーダーを再生する試み
shortTitle: BDZ-RX55 Linux化の調査
summary: 使われなくなった2010年製のソニーBDZ-RX55を、地デジが受信できるLinuxサーバーにできないか調べました。公開ソース、HDD、受信基板まで調査しましたが、独自OSの起動には至らず、別の機器を利用する方向へ切り替えました。
why: 既存のテレビ機器を再利用し、なるべく買い足さずに受信・配信環境を整えたかったためです。
kind: personal
status: 技術調査・方針転換
notice: 自己所有機器を対象とした非公式の個人調査です。録画データや実機固有の情報は公開していません。
publishedAt: 2026-12-31
order: 61
appendToIndex: true
tags: [技術調査, 組み込みLinux, ハードウェア]
tech: [Linux, Python, HDD解析, ファームウェア解析]
hideEmptySections: true
problem: 先にDebian化したnasneでは地デジ配信に成功していましたが、地デジチューナーは1系統です。BDZ-RX55のダブルチューナーを再利用できれば、同時に受信できる番組を増やせる可能性がありました。
solution: メーカーが公開したLinuxソースの調査、HDDの読み取り専用イメージ取得・照合、実機の受信基板の観察を進めました。OSの起動経路と受信部を分け、既存機能を残したまま再利用できるかを検討しました。
role: 検証方針の設計、実機の分解・操作、HDDの保全、解析結果に基づく方針判断を担当しました。
challenges:
  - GPL公開ソースがあっても、製品の起動経路やチューナーの制御方法が分かるとは限りません。
  - 受信基板SUT-TJ201Zには2系統分のCLK・DATA・SYNC・VALIDとI2Cの表記がありました。しかし実際の信号の電気仕様や通信方法は確定していません。
  - 予備HDDで起動を試みるとSYSTEM ERRORが表示され、元のHDDでも同じエラーが発生しました。原因は確定しておらず、純正環境の復旧も独自Linuxの起動も確認できていません。
verification:
  - 別機器のnasneではDebian上で地デジを5分間受信し、平均15.21Mbpsの配信を実測しました。これはRX55での成功を示すものではありません。
  - HDD末尾の約702MBは別の読み取り結果と照合し、全件一致しました。HDD全体の完全性や起動可能性を保証するものではありません。
  - HDDを外しても本体がエラー表示することを確認しました。本体側に起動処理がある証拠ですが、OS全体が基板上にあるとは断定できません。
aiUsage: AIと分担し、公開資料の読み解き、読み取り専用検査の設計、結果の再検証、未確認事項の整理を行いました。実機の状態と推測を混同しないことを重視しました。
photos:
  - src: /works/rx55/disassembled-overview.webp
    width: 868
    height: 1120
    alt: カバーを外したBDZ-RX55の内部。光学ドライブと複数の基板、赤いSATAケーブルが見える。
    caption: 01 分解直後の内部。HDDだけでなく、本体側の構成も観察しました。
  - src: /works/rx55/main-board.webp
    width: 993
    height: 963
    alt: 大きなアルミ製の放熱板、周辺のICと複数のコネクターがある基板。
    caption: 02 放熱板周辺の基板。起動に関わる部品を探しましたが、OSの保存場所は特定できませんでした。
  - src: /works/rx55/board-connectors.webp
    width: 1120
    height: 839
    alt: 基板間を接続する2つの多ピンコネクターと大型ICの拡大写真。
    caption: 03 基板間の接続部。受信部の再利用を考え、コネクターや基板の表記を記録しました。電気仕様は未確認です。
  - src: /works/rx55/chip-markings.webp
    width: 897
    height: 1040
    alt: ソニーCXD4702AGB、Realtek RTL8110SCL、ソニーCXD9957GFなどの型番が見える基板の拡大写真。
    caption: 04 型番の読み取り。大きなソニー製ICと、LAN端子付近のRealtek製ICを確認しました。
  - src: /works/rx55/flash-candidate.webp
    width: 890
    height: 815
    alt: 基板上のIC601と、接着剤に一部覆われたMacronix製ICの部分的な刻印。
    caption: 05 不揮発性メモリの候補IC601。型番は一部しか読めず、内容・容量・起動時の役割は未確認です。
sourcePublic: false
sourceNote: 調査記録は非公開で管理しています。
---

## 基板のチップを調べる

実機の刻印を拡大して読み取り、部品メーカーの公開資料と照合しました。刻印で確認できた型番、部品一般の用途、RX55での実際の役割は別のものとして整理しています。

| 部品・刻印 | 調査結果 |
| --- | --- |
| SONY CXD4702AGB | **型番確認・機能推定。** 大型ICで、主制御SoCの候補。CPUのアーキテクチャ、起動処理の担当は未確認。 |
| Realtek RTL8110SCL | **型番確認・系統照合。** LAN端子の近くに実装されており、Ethernetコントローラーと判断。[RealtekのRTL8110SC系公開資料](https://www.realtek.com/Download/List?cate_id=583&menu_id=297)も参照。実機Linuxからの利用は未検証。 |
| Silicon Image SiI9134CTU | **型番・部品用途確認。** HDMI端子付近の送信IC。[メーカーのデータシート（PDF）](https://datasheet.ersaelectronics.com/static/datasheets/lattice-semiconductor/lattice-semiconductor-sii9134ctu.pdf)でHDMI送信機能を確認。 |
| Analog Devices ADSP-21367 | **型番・部品用途確認。** [SHARCシリーズの音声処理向けDSP](https://www.analog.com/jp/products/adsp-21367.html)。RX55での具体的な処理分担は未確認。 |
| SONY CXD9957GF | **型番確認・役割不明。** 映像関連ICの可能性を考えたが、機能を確定できる資料は未確認。 |
| ELPIDA（IC202・IC204） | **DDR2 SDRAM候補。** 刻印はEDE11…AEBG系に見えるが不鮮明。[ELPIDAの同系統データシート](https://www.alldatasheet.com/html-pdf/308542/ELPIDA/EDE1116AEBG-8E-F/225/1/EDE1116AEBG-8E-F.html)では1Gbit/個。2個が同容量なら合計256MiBと推定できるが、正確な型番と実際に認識される容量は未確認。 |
| Macronix（IC601） | **刻印の一部…0CTTI-70G・NORフラッシュ候補。** [メーカーのパラレルNOR製品資料](https://www.mxic.com.tw/en-us/products/NOR-Flash/Parallel-NOR-Flash/Pages/default.aspx)を参考にしたが、接着剤で隠れた型番全体、容量、保存内容、起動時の役割は未確認。 |
| IC1902・IC402・IC404 | **周辺部品の観察。** IC1902はLAN用設定メモリ候補、IC402はクロック関連候補、IC404は未実装と見られる。型番や役割は確定していない。 |
| 受信基板 SUT-TJ201Z | **表記確認。** 部品番号8-597-704-02、基板番号1-881-338-21、コネクターCN8001を記録。基板裏に2系統のCLK・DATA・SYNC・VALIDとI2Cの表記を確認したが、実際の信号形式・電気仕様・独立したチューナー制御は未検証。 |

HDDの外にも不揮発性メモリの候補があったため、起動に必要な情報が本体側で管理されている可能性を考えました。ただし、IC601にどんな情報が入っているかを読み出して確認したわけではありません。写真と型番だけで、OSの保存場所やチューナーの制御方法を断定しないことが今回の大切な判断材料でした。

## 一か八か、Fire TVに切り替えます

nasneがうまくいったので、もう一台の古いレコーダーもいけるのではないかと思っていました。公開ソースを見つけ、HDDを読み出し、ついにはチューナー基板の裏に印刷された2系統の信号名まで辿り着きました。

基板をUSBチューナー化する道も考えましたが、目的は同時視聴を増やすこと。そこで、録画対応のFUNAI Fire TVの内蔵チューナーを利用できないか、一か八かそちらに切り替えることにしました。

まだ成功したわけではありません。録画専用チューナーに独立してアクセスできるか、正規のインターフェースで映像を配信できるかが次の検証課題です。

うまくいかなかった過程も、次の選択肢につながる技術調査として残しておきます。
