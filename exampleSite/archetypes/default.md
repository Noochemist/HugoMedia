---
title: '{{ replace .File.ContentBaseName "-" " " | title }}'
created: '{{ .Date }}'
date: '{{ .Date }}'
published: '{{ .Date }}'
updated: '{{ .Date }}'
pin: -1
pin_all: -1
draft: true
# 封面亮点（主信息），留空时默认使用标题
lead: ''
# description 的短别名，留空时回退 description / 摘要
desc: ''
---