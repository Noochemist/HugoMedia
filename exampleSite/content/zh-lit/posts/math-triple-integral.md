---
title: "三重積分：球座標法推導球體體積"
date: 2026-11-16
published: 2026-11-16
tags: ["數學", "高等數學", "三重積分"]
categories: ["數學"]
math: true
---
# 三重積分：球座標法推導球體體積

此頁示數學公式（KaTeX：行內與塊級）如何呈現於示例內容之中。

## 問題設定與變量代換

設球體 $B = \{ (x,y,z) : x^2 + y^2 + z^2 \le R^2 \}$。改用球座標：

$$
x = \rho\sin\varphi\cos\theta,\quad
y = \rho\sin\varphi\sin\theta,\quad
z = \rho\cos\varphi
$$

其中 $\rho \in [0, R]$、$\varphi \in [0, \pi]$、$\theta \in [0, 2\pi]$，雅可比行列式為 $\rho^2\sin\varphi$。

該球體之體積可由「對一作三重積分」求得：

$$
V = \iiint_{B} 1\,dV
   = \int_0^{2\pi}\int_0^{\pi}\int_0^{R}\rho^2\sin\varphi\,
     d\rho\,d\varphi\,d\theta
$$

## 逐層分離（可分離變量）

因被積函數可分離，三重積分化為三個一重積分之積：

$$
\begin{aligned}
V
&= \left(\int_0^{2\pi} d\theta\right)
   \left(\int_0^{\pi}\sin\varphi\, d\varphi\right)
   \left(\int_0^{R}\rho^2\, d\rho\right)\\
&= (2\pi)(2)\left(\frac{R^3}{3}\right)
   = \frac{4}{3}\pi R^3
\end{aligned}
$$

故球體積之公式為

$$
V = \frac{4}{3}\pi R^3 \quad \checkmark
$$

## 推導流程（Mermaid 流程圖）

```mermaid
flowchart LR
  A[被積函數為一] --> B[球座標代換]
  B --> C[雅可比 ρ² sin φ]
  C --> D[分離變量為三積分之積]
  D --> E[V = 4/3 π R³]
```

## 數值驗證（Python 程式碼塊）

```python
import numpy as np
from scipy import integrate

R = 1.0
f = lambda z, y, x: 1.0

# 於球體範圍內對一作數值三重積分
volume, _ = integrate.tplquad(
    f,
    -R, R,
    lambda x: -np.sqrt(R**2 - x**2),      lambda x: np.sqrt(R**2 - x**2),
    lambda x, y: -np.sqrt(R**2 - x**2 - y**2),
    lambda x, y:  np.sqrt(R**2 - x**2 - y**2),
)
print(volume)            # 4.18879...
print(4 / 3 * np.pi * R**3)   # 4.18879...  二者一致
```