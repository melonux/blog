---
title: 什么时候 ∂²f/∂x∂y = ∂²f/∂y∂x？
heading: '什么时候 $\frac{\partial^2 f}{\partial x\,\partial y} = \frac{\partial^2 f}{\partial y\,\partial x}$？'
date: 2026-12-29
description: 从皮亚诺函数的反例出发，用差分和极限解释混合偏导数何时可以交换顺序。
tags: [数学]
---

## 引言

做微积分的习题或大部分工程计算时，常常不过脑子就直接用下述性质：

$$
\frac {\partial^2 f(x,y)}{\partial x \partial y}=\frac {\partial^2 f(x,y)}{\partial y \partial x}
$$

尤其是做二阶优化（如牛顿法）或二阶泰勒展开时，一个多元函数的 Hessian 矩阵往往被视为对称矩阵。从分析的视角看，上述等式的成立是有条件的。从代数的视角看，上述等式能在大部分场合下成立也很神奇。推导过程涉及不少基础概念，很容易搞混，值得仔细记录下来。

## 具体例子

教科书上常用皮亚诺函数作为反例：

$$
f(x,y) = \begin{cases}
xy \frac {x^2 - y^2}{x^2 + y^2}, & (x,y) \ne (0, 0) \\
0, & (x,y) = (0, 0)
\end{cases}
$$

由求导法则可以得到以下代数结论，这里用函数下标来简化偏导数的符号，比如 $f_x = \frac {\partial f}{\partial x}, f_{xy} = \frac {\partial f_y}{\partial x}$。在 $(x,y) \ne (0,0)$ 时有：

$$
\begin{aligned}
f_x(x,y) &= y \cdot \frac {x^4+4x^2y^2-y^4}{(x^2+y^2)^2} \\
f_y(x,y) &= x \cdot \frac {x^4 - 4x^2 y^2 - y^4}{(x^2 + y^2)^2} \\
f_{xy}(x,y) = f_{yx}(x,y) &= \frac{x^6+9 x^4 y^2-9x^2 y^4-y^6}{(x^2+y^2)^3}
\end{aligned}
$$

由于 $f, f_x, f_y$ 分别是 $xy, y, x$ 乘以有界分式的形式，当 $(x,y) \to (0,0)$ 时，函数值都趋于 $0$。而在原点处，$f(0,0)=0$ 是题目设定，$f_x(0,0)=0, f_y(0,0)=0$ 是按偏导定义算出的值，于是它们在 $\mathbb{R}^2$ 上连续。但是 $f_{xy}, f_{yx}$ 则不同，那些救命的系数被消掉，只剩下有界分式了。这使它们在原点附近的行为变得复杂起来。

特别注意，虽然 $f_{xy}, f_{yx}$ 的**除原点外解析式一样，但二者是不同的函数**。$f_{xy}$ 是 $f_y$ 对 $x$ 求偏导数，由定义，**需要先锁定 $y$，只动 $x$**：

$$
f_{xy}(0,0)=\lim_{x \to 0} \frac {f_y(x,0) - f_y(0,0)} x=1
$$

同理，$f_{yx}$ 是 $f_x$ 对 $y$ 求偏导数，由定义，**需要先锁定 $x$，只动 $y$**：

$$
f_{yx}(0,0)=\lim_{y \to 0} \frac {f_x(0,y) - f_x(0,0)} y=-1
$$


由此可见，虽然 $f_{xy}$ 和 $f_{yx}$ 在除原点外的解析式一样，但是 $f_{xy}(0,0) \ne f_{yx}(0,0)$。两个混合偏导数在此分道扬镳，甚至其表达式从不同方向逼近原点，还会得到其他值。比如沿着 $y=x$ 或 $y=-x$ 的斜线逼近原点，得到的结果是 $0$。这也说明，$f_{xy}, f_{yx}$ 在原点处**不连续**。

## 代数视角

暂时忽略极限，仅应用求导法则，为何 $f$ 在交换 $\partial_x,\partial_y$ 顺序后，得到的结果不变呢？

### 第一种思路：求导法则

检查每一条求导法则在交换偏导顺序后的效果。

- 对单项式 $u(x,y)=k x^m y^n$：$u_{xy} = kmn x^{m-1} y^{n-1}$, $u_{yx} = knm x^{m-1} y^{n-1}$，所以 $u_{xy} = u_{yx}$ ；

  下面假设子表达式 $u,v$ 已经满足 $u_{xy}=u_{yx},\ v_{xy}=v_{yx}$ 。

- 加法法则 $u \pm v$：

  $$
  \begin{aligned}
  (u \pm v)_{xy} &= (u_y \pm v_y)_x \\
    &= u_{xy} \pm v_{xy} \\
    &= u_{yx} \pm v_{yx} \\
    &= (u_x \pm v_x)_y \\
    &= (u \pm v)_{yx}
  \end{aligned}
  $$

- 乘法法则 $uv$：

  $$
  \begin{aligned}
  (uv)_{xy} &= (u_y v + u v_y)_x \\
    &= u_{xy}v + u_y v_x + u_xv_y+uv_{xy} \\
    &= u_{yx} v + u_x v_y + u_y v_x + uv_{yx} \\
    &= (u_x v + u v_x)_y \\
    &= (uv)_{yx}
  \end{aligned}
  $$

- 链式法则 $g(u)$，其中 $g$ 是 $\sin, e^t, \ln t, t^{-1}$ 之类的一元初等函数：

  $$
  \begin{aligned}
  (g(u))_{xy} &= (g'(u)\ u_y)_x \\
   &= g''(u)\ u_x u_y + g'(u)\ u_{xy} \\
   &= g''(u)\ u_y u_x + g'(u)\ u_{yx} \\
   &= (g'(u)\ u_x)_y \\
   &= (g(u))_{yx}
  \end{aligned}
  $$

利用归纳法，“交换偏导顺序不影响结果”的性质可以自底向上一层一层传到最外层的表达式。

### 第二种思路：差分算子

考察差分算子，本质是多次平移彼此独立。先定义两个平移算子：

$$
T_x^h f(x, y) = f(x+h, y), \qquad T_y^k f(x, y) = f(x, y+k)
$$

先往东走 $h$ 再往北走 $k$，和先往北走 $k$ 再往东走 $h$，当然落在同一个点：

$$
T_x^h T_y^k f(x,y) = T_y^k T_x^h f(x,y)=f(x+h, y+k)
$$

所以 $T_x^h T_y^k = T_y^k T_x^h$ 。而差分算子：$\Delta_x = T_x^h - I$，$\Delta_y = T_y^k - I$ 就是平移后减去自身。容易验证，它们拼出来的差商是相等的：

$$
\frac{\Delta_x \Delta_y}{hk} = \frac{(T_x^h - I)(T_y^k - I)}{hk} = \frac{(T_y^k - I)(T_x^h - I)}{kh} = \frac{\Delta_y \Delta_x}{kh}
$$

所以 $\Delta_x \Delta_y = \Delta_y \Delta_x$ 。而 $f$ 在 $(x_0, y_0)$ 点的二阶混合偏导数就是上述差商在不同顺序下的累次极限。于是，只要还没取极限，基于几何事实的对称性就会一直保持。

## 分析视角

既然代数操作下无法分辨 $f_{xy}, f_{yx}$，那就再引入分析视角，切实的考虑二阶差商的极限行为。

**第一步**，写出差分。设 $h,k \ne 0$ 且足够小，使得以 $(x_0, y_0)$ 和 $(x_0 + h, y_0 + k)$ 为对顶角的闭矩形完全落在 $(x_0, y_0)$ 的邻域 $U$ 内。函数 $f(x,y)$ 在 $(x_0, y_0)$ 点的二阶混合差分定义为 

$$
\Delta_x \Delta_y f = \varphi(x_0 + h) - \varphi(x_0)
$$

$$
\Delta_y \Delta_x f = \psi(y_0 + k) - \psi(y_0)
$$

其中

$$
\varphi(x) = f(x, y_0 + k) - f(x,y_0)
$$

$$
\psi(y) = f(x_0 + h, y) - f(x_0, y)
$$

特别注意上面两个一阶差分函数中，哪些部分是变量，哪些部分是常量。这一步只需要 $f$ 在矩形的四个顶角有定义即可，不依赖任何连续或可导条件。

**第二步**，分析二阶混合差商在 $h,k$ 趋近于 $0$ 时的极限行为，看看下述两个极限是否相同：

$$
f_{xy}(x_0,y_0)= \lim_{h \to 0} \lim_{k \to 0} \frac {\Delta_x \Delta_y f}{hk} \overset{?}{=} \lim_{k \to 0} \lim_{h \to 0} \frac {\Delta_y \Delta_x f}{hk} = f_{yx}(x_0,y_0)
$$

通过对 $\varphi(x)$ 和 $\psi(y)$ 应用拉格朗日中值定理，得到下述等式，其中 $\theta_1, \theta_2 \in (0,1)$：

$$
\varphi(x_0+h) - \varphi(x_0) = h \varphi'(x_0 + \theta_1 h) = h\bigl[f_x(x_0+\theta_1 h, y_0+k) - f_x(x_0+\theta_1 h, y_0)\bigr]
$$

$$
\psi(y_0+k) - \psi(y_0) = k \psi'(y_0 + \theta_2 k) = k\bigl[f_y(x_0+h, y_0+\theta_2 k) - f_y(x_0, y_0+\theta_2 k)\bigr]
$$

这一步需要 **$f_x$ 和 $f_y$ 在邻域 $U$ 内存在**，否则中值定理就会失效，拿不到 $\theta_1, \theta_2$。

**第三步**，对 $f_x$（关于 $y$）和 $f_y$（关于 $x$）再次应用拉格朗日中值定理，其中 $\theta_3, \theta_4 \in (0,1)$：

$$
f_x(x_0+\theta_1 h, y_0+k) - f_x(x_0+\theta_1 h, y_0) = k\,f_{yx}(x_0+\theta_1 h, y_0+\theta_3 k)
$$

$$
f_y(x_0+h, y_0+\theta_2 k) - f_y(x_0, y_0+\theta_2 k) = h\,f_{xy}(x_0+\theta_4 h, y_0+\theta_2 k)
$$

这一步需要 **$f_{xy}$ 和 $f_{yx}$ 在邻域 $U$ 内存在**，否则拿不到 $\theta_3, \theta_4$，没法把一阶偏导的差变成二阶混合偏导的值。

应用上一节的结论可得：

$$
\frac {\Delta_x \Delta_y f}{hk} = f_{yx}(x_0+\theta_1 h, y_0+\theta_3 k) = 
 f_{xy}(x_0+\theta_4 h, y_0+\theta_2 k) = \frac {\Delta_y \Delta_x f}{kh} \tag{1}
$$

**第四步**，回忆一下，偏导数的定义就是按求导顺序取**累次极限**：

$$
f_{xy} = \partial_x(f_y) = \lim_{h\to 0}\frac{\Delta_x f_y}{h}
= \lim_{h\to 0}\frac{1}{h}\,\Delta_x\!\left(\lim_{k\to 0}\frac{\Delta_y f}{k}\right) = \lim_{h\to 0}\lim_{k\to 0} \frac{\Delta_x(\Delta_y f)}{hk}
$$

同理 

$$
f_{yx} = \lim_{k\to 0}\lim_{h \to 0} \frac{\Delta_y(\Delta_x f)}{kh}
$$

有趣的是，$\Delta_x(\Delta_y f)$ 按定义是**由内向外**取极限得到 $f_{xy}$，而两次中值定理是**由外向内**剥壳得到 $f_{yx}$；因为 $\Delta_x(\Delta_y f)$ 和 $\Delta_y(\Delta_x f)$ 相等，正好拿来把两者画上等号。

**第五步**，取极限。要让 $f_{xy}(x_0, y_0) = f_{yx}(x_0, y_0)$，通常会施加一个**充分条件**：**$f_{xy}$ 和 $f_{yx}$ 在 $(x_0, y_0)$ 处连续**，只在这**一点**连续就够了。（注：施加弱一些的条件也可以，留作其他文章讨论）

需要特别注意，一个二元函数在 $(x_0, y_0)$ 点连续的条件，可不是像混合偏导数那样只要累次极限相同就行，而是**二重极限**结果等于这个函数在该点的值。即：

$$
\lim_{(h,k) \to (0,0)} f_{xy}(x_0 + h, y_0 + k) = f_{xy}(x_0, y_0)
$$

这意味着要保证沿 $(x_0, y_0)$ 邻域中的任意曲线逼近此点，得到的极限都相同且等于该点的函数值。既然 $\theta_1, \theta_2, \theta_3, \theta_4 \in (0, 1)$，当 $(h, k) \to (0, 0)$ 时，两个中间点 $(x_0+\theta_1 h, y_0+\theta_3 k)$ 与 $(x_0+\theta_4 h, y_0+\theta_2 k)$ 都会趋近于 $(x_0, y_0)$。对第三步得到的等式 $(1)$ 左边取二重极限 $(h, k) \to (0, 0)$，由连续性得：

$$
L := \lim_{(h,k)\to(0,0)} \frac{\Delta_x\Delta_y f}{hk} = \lim_{(h,k)\to(0,0)} f_{yx}(x_0+\theta_1 h, y_0+\theta_3 k) = f_{yx}(x_0, y_0)
$$

同理，对右边也取相同的二重极限，必定得到相同的极限值 $L$：

$$
\lim_{(h,k)\to(0,0)} \frac{\Delta_y\Delta_x f}{kh} = \lim_{(h,k)\to(0,0)} f_{xy}(x_0+\theta_4 h, y_0+\theta_2 k) = f_{xy}(x_0, y_0) = L
$$

到这里还需要处理一个技术细节，毕竟混合偏导数是使用累次极限定义的。根据多元微积分的定理，**只要二重极限存在，且相应的累次极限的内层极限存在，整个累次极限就一定存在且等于二重极限**。这里两个内层极限分别由 $f_y, f_x$ 在邻域 $U$ 内存在而得到保证（见第二步），因此：

$$
f_{xy}(x_0, y_0) = \lim_{h\to 0}\lim_{k\to 0} \frac{\Delta_x\Delta_y f}{hk} = L = \lim_{k\to 0}\lim_{h\to 0} \frac{\Delta_y\Delta_x f}{kh} = f_{yx}(x_0, y_0)
$$

那为何平时的习题或许多工程计算中，很少遇到偏导顺序无法交换的情况呢？这是因为它们使用的往往是多项式、$\sin, \cos, e^x, \ln$、分母不为零的有理函数，以及它们有限次的加减乘除与复合，在定义域内都是 **无穷次可微（$C^\infty$）** 的。而想构造出 $f_{xy} \neq f_{yx}$，你几乎必须专门用分段函数在某个奇点设埋伏，这就太刻意了。所以大部分情况下都可以放心地交换。在神经网络中使用的激活函数（Sigmoid、Tanh、GELU、SiLU、Softmax）和损失函数（MSE、交叉熵）天然是 $C^\infty$，处处无穷次可导的。就算是 ReLU 这种不光滑的函数 $\max(0,z)$ ，只要不是刚好踩在 $z=0$ 上也不会有事儿，在浮点计算时几乎不可能精准落在上面。

## 总结

现在我们已经理解了，在大多数时候，都可以认为交换偏导顺序不会影响结果。可毕竟不是全部，所以还是要留意 **$f$ 的分段分界点，分母能为 $0$ 的点，以及像 $|x|,\ \max$ 有折角的位置**。在这些位置之外，放心地按求导规则计算解析式；在这些位置上，就要老老实实先用定义求一阶偏导函数，比如把 $f_x(x_0, y), f_y(x, y_0)$ 单独算出来，再用定义求二阶混合偏导。

## 附录

### 高阶差分

对多元函数 $f$ 取 $n$ 阶混合差分，就是在 $n$ 维长方体 $[x_1, x_1+h_1] \times \cdots \times [x_n, x_n+h_n]$ 上，遍历全部 $2^n$ 个顶点（每个 $i_k \in \{0, 1\}$）：

$$
\Delta = \sum_{i_1,\dots,i_n \in \{0,1\}} (-1)^{\,n - (i_1+\cdots+i_n)}\, f\bigl(x_1 + i_1 h_1,\; \dots,\; x_n + i_n h_n\bigr)
$$

从 $(h_1,\dots,h_n)$ 那一角出发，**按奇偶性交替加减** 。每把一个坐标退回起点，符号就反转一次（图一）。例如 $f(x,y,z)$ 在原点处偏移 $(a,b,c)$ 的xyz三阶混合差分为：

$$
\begin{aligned}
\Delta_{xyz} = \ & + f(a,b,c) \\
           & - f(0,b,c) - f(a,0,c) - f(a,b,0) \\
           & + f(a,0,0) + f(0,b,0) + f(0,0,c) \\
           & - f(0,0,0)
\end{aligned}
$$

<figure class="image-figure">

![三阶混合差分的立方体。八个顶点用三位数编号，蓝色加号标记正项，橙色减号标记负项。](./images/mixed-partial-derivatives/finite-difference-cube.svg)

<figcaption>图-1 三阶混合差分的顶点与符号。图中三位数分别表示 i₁, i₂, i₃ 的取值。</figcaption>
</figure>

顺着这个规律，如果以后遇到带重复指标的混合差分，比如 $\Delta_{xxy}$，其实就是在 $x$ 方向取两次步长 $h_1 = a, h_2 = b$，在 $y$ 方向取步长 $h_3=c$。再套公式遍历 $(i_1, i_2, i_3) \in \{0,1\}^3$，顶点坐标分别是 $(0+i_1 a + i_2 b, 0+i_3 c)$，一共八个顶点：

$$
\begin{aligned}
\Delta_{xxy} = \ & + f(a+b,c) \\
           & - f(b,c) - f(a,c) - f(a+b,0) \\
           & + f(0,c) + f(b,0) + f(a,0) \\
           & - f(0,0)
\end{aligned}
$$

如果已知 $f_{xxy}$ **存在且连续**，那就可以取相同的步长 $h_1 = h_2 = a$，从而合并一些项来简化运算。

### 二重极限保证累次极限

定理：设在 $(0, 0)$ 的某个去心邻域内（更准确地说，在 $0 < |h| < \eta,\ 0 < |k| < \eta$ 上）有定义的二元函数 $f(h, k)$ 满足：

1. **二重极限存在**：$\displaystyle \lim_{(h,k)\to(0,0)} f(h, k) = L$；
2. **内层极限存在**：对满足 $0 < |h| < \eta$ 的每个 $h$，极限 $\displaystyle \varphi(h) := \lim_{k\to 0} f(h, k)$ 都存在。

则累次极限 $\displaystyle \lim_{h\to 0}\lim_{k\to 0} f(h, k) = \lim_{h\to 0} \varphi(h)$ 存在且等于 $L$。

**证明**

任取 $\varepsilon > 0$。

1. **用二重极限的定义框住 $f(h, k)$**
   
   由 $\lim_{(h,k)\to(0,0)} f(h, k) = L$，则存在 $0 < \delta_1 < \eta$，使得当 $0 < \sqrt{h^2 + k^2} < \delta_1$ 且 $h,k \ne 0$ 时，就有：

   $$
   |f(h, k) - L| < \frac{\varepsilon}{2}
   $$

   这里先取 $\varepsilon/2$，是为了抵消第 3 步取极限后“$<$ 变 $\le$” 。

2. **取一个小正方形放进这个圆盘里**

   令 $\delta = \delta_1 / \sqrt{2} > 0$ （见图-2）。那么在正方形区域 $0 < |h| < \delta$ 且 $0 < |k| < \delta$ 中的 $h,k$ 就必定满足：

   $$
   0 < \sqrt{h^2 + k^2} < \sqrt{\delta^2 + \delta^2} = \sqrt{2}\,\delta = \delta_1
   $$

   因此也必定满足：

   $$
   |f(h, k) - L| < \frac{\varepsilon}{2}
   $$

   <figure class="image-figure">

   ![以原点为中心，半边长为 η 的大正方形包含半径为 δ₁ 的圆盘，圆盘内接半边长为 δ 的小正方形。两条坐标轴均被排除。](./images/mixed-partial-derivatives/limit-neighborhoods.svg)

   <figcaption>图-2 二重极限证明中的三个嵌套区域。小正方形的四个角落在圆周上。证明只取小正方形的内部，并且排除两条坐标轴上的点。</figcaption>
   </figure>

3. **固定这个 $h$，对 $k$ 取极限**

   因为 $0 < |h| < \delta \le \eta$，前提 2 保证了内层极限 $\varphi(h) = \lim_{k\to 0} f(h, k)$ **确实存在**。
   对上式两边固定 $h$ 并取 $\lim_{k \to 0}$，由 $\lim |u| = |\lim u|$，以及极限的保不等式性（取极限后严格不等号变成  $\le$），得：

   $$
   |\varphi(h) - L| \le \frac{\varepsilon}{2} < \varepsilon
   $$

4. **收尾**

   综合第 2、3 步：对任意 $\varepsilon > 0$，我们找到了 $\delta > 0$，使得只要 $0 < |h| < \delta$，就有 $|\varphi(h) - L| < \varepsilon$。按一元函数极限定义，即：

   $$
   \lim_{h\to 0}\lim_{k\to 0} f(h, k) = \lim_{h\to 0} \varphi(h) = L
   $$
