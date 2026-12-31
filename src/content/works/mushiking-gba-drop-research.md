---
title: ムシキングGBA カード排出ロジックの解析・検証
summary: 子どもの頃から遊んできたムシキングで、レアカードの出やすさは何で変わるのか。カード88種の抽選データを取り出すツールを作り、物語の中の日付によって確率が変わることを確かめました。
kind: personal
status: 技術調査
notice: 市販ゲームを対象にした非公式の個人調査です。公開しているのは調査記録と自作ツール、集計データです。
publishedAt: 2026-12-30
order: 60
appendToIndex: true
tags: [技術調査, 静的解析, 確率]
tech: [Python, mGBA, CSV]
hideEmptySections: true
problem: 対戦場所や相手の影響と、物語が進んだ影響を、遊んだときの印象だけで切り分けるのは困難です。
solution: 2026年12月30日、自己所有の『甲虫王者ムシキング グレイテストチャンピオンへの道』日本版GBAのROM（32 MiB）を調査しました。Pythonで抽選の重みを抽出・集計し、CSVと自動検証の仕組みを公開しました。
verification:
  - エミュレーターのmGBAで抽選処理を直接呼び出し、別に作ったモデルの予測と40,000回すべてでカードの番号が一致しました。
  - このうち場所や相手などを変えた10条件では、同じ乱数を使うと各1,000回の結果が基準と同じ順に並びました。イベントなど別の報酬経路は未確認です。
source: https://github.com/Bank-san/mushiking-gba-drop-research
sourcePublic: true
---
