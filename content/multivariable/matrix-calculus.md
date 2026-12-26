---
title: Matrix calculus
summary: 'Jacobians, Hessians and gradients of vector expressions, up to backprop.'
visualiser: backprop
quiz: true
---

## Derivatives of vector functions

Partial derivatives handle $f : \mathbb R^n \to \mathbb R$. Machine learning needs more: layers map vectors to vectors, and losses depend on whole matrices of weights. Matrix calculus organises all the partial derivatives so that the chain rule becomes matrix multiplication.

- For $f : \mathbb R^n \to \mathbb R$, the **gradient** $\nabla f(\mathbf x)$ is the column vector of partials $\frac{\partial f}{\partial x_j}$.
- For $\mathbf f : \mathbb R^n \to \mathbb R^m$, the **Jacobian** is the $m \times n$ matrix

$$J_{ij} = \frac{\partial f_i}{\partial x_j}.$$

Row $i$ is the gradient of the output $f_i$ (transposed). The Jacobian is the best linear approximation: $\mathbf f(\mathbf x + \mathbf h) \approx \mathbf f(\mathbf x) + J\mathbf h$.

<div class="example" markdown="1">
#### A Jacobian

1. $\mathbf f(x, y) = (x^2y,\; x + \sin y)$ maps $\mathbb R^2 \to \mathbb R^2$.
2. Row 1: $\left(\frac{\partial}{\partial x}x^2y,\ \frac{\partial}{\partial y}x^2y\right) = (2xy,\ x^2)$. Row 2: $(1,\ \cos y)$.
3. $J = \begin{pmatrix} 2xy & x^2 \\ 1 & \cos y \end{pmatrix}$. At $(1, 0)$ it's $\begin{pmatrix} 0 & 1 \\ 1 & 1 \end{pmatrix}$.
</div>

## The chain rule

If $\mathbf x \mapsto \mathbf u = \mathbf f(\mathbf x) \mapsto \mathbf g(\mathbf u)$, then

$$J_{\mathbf g \circ \mathbf f}(\mathbf x) = J_{\mathbf g}(\mathbf f(\mathbf x))\; J_{\mathbf f}(\mathbf x).$$

The shapes check themselves: if $J_{\mathbf f}$ is $m \times n$ and $J_{\mathbf g}$ is $p \times m$, the product is $p \times n$. For a scalar loss $L$ at the end of a chain, $\nabla_{\mathbf x} L = J_{\mathbf f}^{\mathsf T}\,\nabla_{\mathbf u} L$: the gradient flows **backwards**, multiplied by each Jacobian's transpose.

## Three gradients worth memorising

| $f(\mathbf x)$ | $\nabla f$ |
|---|---|
| $\mathbf a^{\mathsf T}\mathbf x$ | $\mathbf a$ |
| $\mathbf x^{\mathsf T}A\mathbf x$ | $(A + A^{\mathsf T})\mathbf x$, which is $2A\mathbf x$ if $A$ is symmetric |
| $\lVert A\mathbf x - \mathbf b\rVert^2$ | $2A^{\mathsf T}(A\mathbf x - \mathbf b)$ |

Each is the multi-dimensional version of a familiar rule: $(ax)' = a$, $(ax^2)' = 2ax$ and $((ax - b)^2)' = 2a(ax - b)$. To prove one, write it out in coordinates. For instance, $\mathbf x^{\mathsf T}A\mathbf x = \sum_{i,j} a_{ij}x_ix_j$, and differentiating with respect to $x_k$ picks up $\sum_j a_{kj}x_j + \sum_i a_{ik}x_i$: row $k$ of $(A + A^{\mathsf T})\mathbf x$.

<div class="example" markdown="1">
#### Checking $\nabla(\mathbf x^{\mathsf T}A\mathbf x)$

1. Take $A = \begin{pmatrix} 2 & 1 \\ 3 & 4 \end{pmatrix}$ and $\mathbf x = (1, 2)$.
2. Formula: $(A + A^{\mathsf T})\mathbf x = \begin{pmatrix} 4 & 4 \\ 4 & 8 \end{pmatrix}\begin{pmatrix} 1 \\ 2 \end{pmatrix} = \begin{pmatrix} 12 \\ 20 \end{pmatrix}$.
3. By hand: $\mathbf x^{\mathsf T}A\mathbf x = 2x^2 + (1 + 3)xy + 4y^2$, so $\nabla = (4x + 4y,\ 4x + 8y) = (12, 20)$ at $(1, 2)$. They agree.
</div>

**The normal equations, re-derived.** Least squares minimises $\lVert A\mathbf x - \mathbf b\rVert^2$. Setting the gradient to zero, $2A^{\mathsf T}(A\mathbf x - \mathbf b) = \mathbf 0$, gives $A^{\mathsf T}A\mathbf x = A^{\mathsf T}\mathbf b$: the same equations that projection gave in [Orthogonality & least squares](/linear-algebra/orthogonality), now from calculus.

## The Hessian

The **Hessian** collects the second partials: $H_{ij} = \frac{\partial^2 f}{\partial x_i\,\partial x_j}$. It's the Jacobian of the gradient, and it's symmetric when the second partials are continuous. For $f = \mathbf x^{\mathsf T}A\mathbf x$, $H = A + A^{\mathsf T}$, a constant. For $f(x, y) = ax^2 + bxy + cy^2$, $H = \begin{pmatrix} 2a & b \\ b & 2c \end{pmatrix}$. The Hessian decides whether a stationary point is a minimum: see [Taylor in n dimensions & convexity](/multivariable/taylor-convexity).

## Backpropagation

A neural network is a long composition: $\mathbf z = W_1\mathbf x + \mathbf b_1$, then $\mathbf h = g(\mathbf z)$ for an activation function $g$ (such as the sigmoid or ReLU), then $\hat y = \mathbf v^{\mathsf T}\mathbf h + b_2$, then $L = \tfrac12(\hat y - y)^2$. Training needs $\partial L / \partial(\text{every weight})$. **Backpropagation** is the chain rule evaluated from the loss backwards, storing each intermediate gradient so that it's computed once:

$$\frac{\partial L}{\partial \hat y} = \hat y - y, \quad \frac{\partial L}{\partial \mathbf v} = \frac{\partial L}{\partial \hat y}\mathbf h, \quad \frac{\partial L}{\partial \mathbf h} = \frac{\partial L}{\partial \hat y}\mathbf v, \quad \frac{\partial L}{\partial \mathbf z} = \frac{\partial L}{\partial \mathbf h} \odot g'(\mathbf z), \quad \frac{\partial L}{\partial W_1} = \frac{\partial L}{\partial \mathbf z}\,\mathbf x^{\mathsf T}.$$

Here $\odot$ multiplies entry by entry, because $g$ acts on each entry separately: its Jacobian is diagonal. Step through these in the interactive, and compare backprop's $\partial L/\partial w_{11}$ with a finite-difference estimate.

<div class="example" markdown="1">
#### Backprop by hand

1. One input, one hidden ReLU unit, one output: $x = 2$, $w_1 = 1.5$, $b_1 = -1$, $v = 0.5$, $b_2 = 0$, target $y = 3$.
2. Forward: $z = 1.5 \times 2 - 1 = 2$, $h = \mathrm{ReLU}(2) = 2$, $\hat y = 0.5 \times 2 = 1$, $L = \tfrac12(1 - 3)^2 = 2$.
3. Backward: $\frac{\partial L}{\partial \hat y} = -2$; $\frac{\partial L}{\partial v} = -2 \times h = -4$; $\frac{\partial L}{\partial h} = -2 \times v = -1$; $\frac{\partial L}{\partial z} = -1 \times 1 = -1$ (ReLU's slope is $1$, since $z > 0$); $\frac{\partial L}{\partial w_1} = -1 \times x = -2$; $\frac{\partial L}{\partial b_1} = -1$.
4. A gradient step with $\eta = 0.1$ raises $v$ to $0.9$ and $w_1$ to $1.7$, both pushing $\hat y$ up towards $3$.
</div>

!!! idea "Key idea"
    Reverse mode (backprop) gets the gradient of **one** output with respect to **all** $n$ inputs in a small constant multiple (typically 2–5×) of the cost of one forward pass. Forward mode would need $n$ passes. That asymmetry, one loss and millions of weights, is why deep learning is computationally possible at all.

!!! warning "Common trap"
    Shapes and layouts. Some books write the derivative of a scalar with respect to a column vector as a row vector ("numerator layout"), and others as a column ("denominator layout"). Pick one and check every product's dimensions. Also, $\nabla(\mathbf x^{\mathsf T}A\mathbf x)$ is $2A\mathbf x$ **only** when $A$ is symmetric.

!!! cs "Why CS cares"
    PyTorch, JAX and TensorFlow implement automatic differentiation: they record the computational graph during the forward pass and run reverse mode on it. Vanishing gradients come from multiplying many small Jacobians together (sigmoid's slope is at most $\tfrac14$), which is why ReLU, residual connections and normalisation layers exist. Jacobians also appear in robotics (joint velocities to hand velocity), graphics (texture mapping) and Newton's method for systems, $\mathbf x \leftarrow \mathbf x - J^{-1}\mathbf f(\mathbf x)$.
