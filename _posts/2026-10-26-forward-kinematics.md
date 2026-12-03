---
layout: post
title: Forward Kinematics – From Joint Angles to Robot Pose
date: 2026-11-20 12:00:00
description: "A mathematical exploration of forward kinematics, applying the theory to the UR5e robot and validating the results through simulation in MuJoCo."
categories: Robotics
thumbnail: assets/blog/FK/joints.jpeg
_styles: |
  .post-content {
    text-align: justify;
  }
  .fk-gif-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.75rem;
    margin: 1.25rem 0;
    align-items: start;
  }
  .fk-gif-row figure {
    margin: 0;
    text-align: center;
  }
  .fk-gif-row img {
    width: 100%;
    height: auto;
    display: block;
    border-radius: 4px;
  }
  .fk-gif-row figcaption {
    font-size: 0.85em;
    margin-top: 0.35rem;
    color: #555;
  }
  @media (max-width: 768px) {
    .fk-gif-row {
      grid-template-columns: 1fr;
    }
  }
  .fk-figure-text {
    display: grid;
    grid-template-columns: minmax(0, 35%) minmax(0, 1fr);
    gap: 1.25rem;
    margin: 1.25rem 0;
    align-items: start;
  }
  .fk-figure-text figure {
    margin: 0;
  }
  .fk-figure-text img {
    width: 100%;
    height: auto;
    display: block;
    border-radius: 4px;
  }
  .fk-figure-text figcaption {
    font-size: 0.85em;
    margin-top: 0.35rem;
    color: #555;
    text-align: center;
  }
  .fk-figure-text__body p:last-child {
    margin-bottom: 0;
  }
  @media (max-width: 768px) {
    .fk-figure-text {
      grid-template-columns: 1fr;
    }
  }
---

You point to a spot in space and tell a robot: "Place the end-effector here." Simple enough, but how does the robot know which joints to move, and by how much, to reach that point in space? Robots do not think in terms of here. They know their joint angles, the limits of their actuators, and the geometry of their links. So how do we tell a robot where to move, when all it knows is how its joints are configured?

The answer lies in kinematics, which connects two ways of describing a robot: joint space, defined by its joint angles, and Cartesian space, defined by the position and orientation of its end-effector. This post focuses on **Forward Kinematics (FK)**: "Given my joint angles, where is the end-effector?". The opposite question, "Given where I want the end-effector to be, what joint angles will get it there?", is the subject of inverse kinematics, covered in a companion post still in progress.

# Forward Kinematics

Let's start with the forward direction. As we said, given the configuration of a robot's joints, FK will help us calculate the position and orientation of its end-effector relative to the robot's base.

To do this, we need to understand how each joint and link contributes to the robot's overall configuration. We'll represent the relationship between consecutive coordinate frames using homogeneous transformation matrices $\mathit{T} = \begin{bmatrix} \mathbf{R} & \mathbf{p} \\\ \mathbf{0} & 1 \end{bmatrix}$, combining rotations and translations into a single mathematical operation. By multiplying these transformations along the robot's kinematic chain, we can obtain the pose of the end-effector.

For this, we'll derive this approach for a general six-degree-of-freedom (6-DoF) robotic arm, then apply it to the geometry of the UR5e. Finally, we'll implement our FK model and compare its results against a simulated UR5e in **MuJoCo** to verify that our calculations match the robot's behavior.

## Representing a Robot with Coordinate Frames

<div class="fk-figure-text">
  <div>
    {% include figure.liquid loading="lazy" path="assets/blog/FK/joints.jpeg" class="img-fluid rounded z-depth-1 w-100" zoomable=true alt="UR5e with joint labels q1 through q6" %}
    <p class="caption">UR5e kinematic chain: joints $q_1,\ldots,q_6$ on a side view of the arm.</p>
  </div>
  <div class="fk-figure-text__body">
    <p>First, let's define the system we're trying to model. We consider a robotic arm as a chain of rigid links connected by joints. The links do not bend or deform, and the joints constrain how consecutive links can move relative to each other. In a serial manipulator, each joint actuates exactly one link, and each link (with the exception of the fixed base) is driven by a single joint. For our six-degree-of-freedom (6-DoF) arm, each joint is revolute, meaning it allows rotation about a fixed axis.</p>
    <p>To describe the robot mathematically, we attach a coordinate frame to each joint. A coordinate frame defines an origin and three perpendicular axes, giving us a reference for describing the position and orientation of the corresponding link. We also define a base frame, which remains fixed, and an end-effector (EE) frame, which moves with the robot.</p>
  </div>
</div>

## From the Base to the End-Effector

Given our previous assumption of a chain of rigid links, we can determine the pose of the end-effector by describing how each link is positioned and oriented relative to the previous one. By combining these individual transformations, we can obtain the pose of the end-effector relative to the robot's base.

For a $n$-joint robotic arm, this relationship can be expressed as:

$${}^0T_n = \prod_{i=1}^{n} {}^{i-1}T_i = {}^0T_1{}^1T_2\cdots{}^{n-1}T_n.$$

Each transformation matrix describes the relationship between two consecutive coordinate frames. The notation tells us exactly which frames are involved: in ${}^{i-1}T_i$, the superscript identifies the reference frame in which the transformation is expressed, while the subscript identifies the frame being described. For example, ${}^0T_1$ describes the pose of the coordinate frame 1 with respect to coordinate frame 0.

## Homogeneous Transformation Matrices

We just saw that the end-effector's pose can be obtained by multiplying the transformations between consecutive coordinate frames. But what does each of these transformations look like mathematically?

We will be representing each transformation with a homogeneous transformation matrix, a $4\times4$ matrix that combines two components: **rotation** and **translation**. Rotation describes the orientation of the frame, while translation describes the position of its origin.

$$
T =
\begin{bmatrix}
r_{11} & r_{12} & r_{13} & p_x \\
r_{21} & r_{22} & r_{23} & p_y \\
r_{31} & r_{32} & r_{33} & p_z \\
0 & 0 & 0 & 1
\end{bmatrix}.
$$

The resulting matrix is composed of three main parts. The upper-left ($\mathbf{R} \in \mathbb{R}^{3\times3}$) block, that describes the orientation of the current coordinate frame relative to the previous frame. The upper-right column, ($\mathbf{p} = [p_x, p_y, p_z]^T$), describes the position of the current frame's origin, expressed in the previous frame's coordinate system. Finally, the bottom row ($\begin{bmatrix}0 & 0 & 0 & 1\end{bmatrix}$), is an auxiliary component that facilitates matrix operations without representing an additional physical transformation.

## Constructing Transformations with DH Parameters

We now know how to represent the transformation between two coordinate frames using a homogeneous transformation matrix. The next question is how to determine the rotation and translation that go into each matrix, given the geometry of the robot.

One approach would be to derive every transformation individually, but this quickly becomes impractical as the number of joints increases. The _Denavit-Hartenberg (DH) convention_ provides a systematic way to describe the geometry of a serial robot using just four parameters for each joint-to-joint transformation. These four DH parameters describe the geometric relationship between consecutive coordinate frames.

- _Joint angle ($\theta_i$)_: the rotation about the joint's $z$-axis
- _Link offset ($d_i$)_: the translation along the joint's $z$-axis
- _Link length ($a_i$)_: the distance between consecutive joint axes, measured along their common normal.
- _Link twist ($\alpha_i$)_: the angle between consecutive joint axes, measured about their common normal.

But why are four parameters enough to describe the transformation between two coordinate frames? After all, a general rigid transformation has six degrees of freedom: three for rotation and three for translation. The trick is that DH doesn't allows to choose the coordinate frames arbitrarily. Instead, it imposes two geometric constraints: the $x$-axis of the next frame must be perpendicular to the previous $z$-axis and intersect it. These constraints restrict the possible transformations, allowing them to be described by just four parameters. Robot Modeling and Control, by Spong, Hutchinson and Vidyasagar, provides a formal proof in this section on existence and uniqueness. I'll spare you the full derivation here, just because the authors do a much better job proving it than I could in a few paragraphs.

### Standard DH vs. Modified DH

Having established what the four DH parameters represent and why they are sufficient to describe the relationship between consecutive coordinate frames under the appropriate geometric constraints, we can now proceed to construct the homogeneous transformation matrix (${}^{i-1}T_i=A_i$).

There are two commonly used variants of the DH convention: _standard DH_ and _modified DH_.
Neither convention is universally preferred; the choice depends on the reference, robot model, or software library we are working with. The important thing is to identify which convention the reference or implementation uses before applying its parameters. But, even if both use the same four types of parameters, they differ in how coordinate frames are assigned and, consequently, in the order in which rotations and translations are applied. This means that their parameter tables and transformation matrices are not directly interchangeable.

#### Standard DH

In the standard DH convention, the transformation from frame $i-1$ to frame $i$ is defined as:

$$ A_i = {}^{i-1}T_i = R_z(\theta_i) \, T_z(d_i) \, T_x(a_i) \, R_x(\alpha_i).$$

In other words, we rotate about the $z$-axis by $\theta_i$, translate along $z$ by $d_i$, translate along $x$ by $a_i$, and finally rotate about $x$ by $\alpha_i$.

Expanding these elementary transformations gives us the standard DH matrix:

$$
A_i = \begin{bmatrix}
c_{\theta_i} & -s_{\theta_i} & 0 & 0 \\
s_{\theta_i} & c_{\theta_i} & 0 & 0 \\
0 & 0 & 1 & 0 \\
0 & 0 & 0 & 1
\end{bmatrix} \begin{bmatrix}
1 & 0 & 0 & 0 \\
0 & 1 & 0 & 0 \\
0 & 0 & 1 & d_i \\
0 & 0 & 0 & 1
\end{bmatrix} \begin{bmatrix}
1 & 0 & 0 & a_i \\
0 & 1 & 0 & 0 \\
0 & 0 & 1 & 0 \\
0 & 0 & 0 & 1
\end{bmatrix} \begin{bmatrix}
1 & 0 & 0 & 0 \\
0 & c_{\alpha_i} & -s_{\alpha_i} & 0 \\
0 & s_{\alpha_i} & c_{\alpha_i} & 0 \\
0 & 0 & 0 & 1
\end{bmatrix} =
\begin{bmatrix}
c_{\theta_i} & -s_{\theta_i}c_{\alpha_i} & s_{\theta_i}s_{\alpha_i} & a_i c_{\theta_i} \\
s_{\theta_i} & c_{\theta_i}c_{\alpha_i} & -c_{\theta_i}s_{\alpha_i} & a_i s_{\theta_i} \\
0 & s_{\alpha_i} & c_{\alpha_i} & d_i \\
0 & 0 & 0 & 1
\end{bmatrix}.
$$

#### Modified DH

Using the modified DH convention, the transformation can be written as

$$A_i = {}^{i-1}T_i = T_x(a_{i-1}) \, R_x(\alpha_{i-1}) \, R_z(\theta_i) \, T_z(d_i).$$

Notice that the link length and link twist are indexed by $i-1$, rather than $i$, and that the order of the transformations differs from standard DH.

Expanding these elementary transformations gives us the modified DH matrix:

$$
\small
A_i = \begin{bmatrix}
1 & 0 & 0 & a_{i-1} \\
0 & 1 & 0 & 0 \\
0 & 0 & 1 & 0 \\
0 & 0 & 0 & 1
\end{bmatrix} \begin{bmatrix}
1 & 0 & 0 & 0 \\
0 & c_{\alpha_{i-1}} & -s_{\alpha_{i-1}} & 0 \\
0 & s_{\alpha_{i-1}} & c_{\alpha_{i-1}} & 0 \\
0 & 0 & 0 & 1
\end{bmatrix} \begin{bmatrix}
c_{\theta_i} & -s_{\theta_i} & 0 & 0 \\
s_{\theta_i} & c_{\theta_i} & 0 & 0 \\
0 & 0 & 1 & 0 \\
0 & 0 & 0 & 1
\end{bmatrix} \begin{bmatrix}
1 & 0 & 0 & 0 \\
0 & 1 & 0 & 0 \\
0 & 0 & 1 & d_i \\
0 & 0 & 0 & 1
\end{bmatrix} =
\begin{bmatrix}
c_{\theta_i} & -s_{\theta_i} & 0 & a_{i-1} \\
s_{\theta_i}c_{\alpha_{i-1}} & c_{\theta_i}c_{\alpha_{i-1}} & -s_{\alpha_{i-1}} & -d_i s_{\alpha_{i-1}} \\
s_{\theta_i}s_{\alpha_{i-1}} & c_{\theta_i}s_{\alpha_{i-1}} & c_{\alpha_{i-1}} & d_i c_{\alpha_{i-1}} \\
0 & 0 & 0 & 1
\end{bmatrix}.
$$

## Applying Forward Kinematics to the UR5e

Now that we've derived the transformation matrices, let's apply them to a real 6DoF robot: the UR5e.

Our goal is to use the robot's geometry to construct the six DH transformation matrices ($A_1,\ldots,A_6$), and multiply them to calculate the end-effector's pose relative to the base.

### The UR5e DH Parameters

The first step is to obtain the geometric parameters of the robot. Fortunately, Universal Robots publishes the DH parameters for its robot models, including the UR5e. We'll use these values with the standard DH convention derived in the previous section.

<div class="table-responsive my-3">
<table class="table table-bordered table-sm table-hover align-middle">
  <thead>
    <tr class="text-center">
      <th scope="col">Joint $i$</th>
      <th scope="col">Joint angle $\theta_i$</th>
      <th scope="col" class="text-end">Link length $a_i$ (m)</th>
      <th scope="col" class="text-end">Link offset $d_i$ (m)</th>
      <th scope="col">Link twist $\alpha_i$ (rad)</th>
    </tr>
  </thead>
  <tbody class="text-center">
    <tr>
      <th scope="row">1</th>
      <td>$q_1$</td>
      <td class="text-end">$0$</td>
      <td class="text-end">$0.1625$</td>
      <td>$\pi/2$</td>
    </tr>
    <tr>
      <th scope="row">2</th>
      <td>$q_2$</td>
      <td class="text-end">$-0.425$</td>
      <td class="text-end">$0$</td>
      <td>$0$</td>
    </tr>
    <tr>
      <th scope="row">3</th>
      <td>$q_3$</td>
      <td class="text-end">$-0.3922$</td>
      <td class="text-end">$0$</td>
      <td>$0$</td>
    </tr>
    <tr>
      <th scope="row">4</th>
      <td>$q_4$</td>
      <td class="text-end">$0$</td>
      <td class="text-end">$0.1333$</td>
      <td>$\pi/2$</td>
    </tr>
    <tr>
      <th scope="row">5</th>
      <td>$q_5$</td>
      <td class="text-end">$0$</td>
      <td class="text-end">$0.0997$</td>
      <td>$-\pi/2$</td>
    </tr>
    <tr>
      <th scope="row">6</th>
      <td>$q_6$</td>
      <td class="text-end">$0$</td>
      <td class="text-end">$0.0996$</td>
      <td>$0$</td>
    </tr>
  </tbody>
</table>
</div>
<div class="caption">
  Source: <a href="https://www.universal-robots.com/br/developer/hardware-and-motion/robot-motion-dh-parameters/">DH parameters documentation</a> (Universal Robots).
</div>

### Constructing the Transformation Matrices

Recall that, using standard DH, the transformation between consecutive frames is

$$A_i = {}^{i-1}T_i = R_z(\theta_i) \, T_z(d_i) \, T_x(a_i) \, R_x(\alpha_i).$$

We can now substitute the corresponding parameters from the table into the standard DH matrix derived earlier. For example, for the first joint, we have:

$$\theta_1=q_1,\qquad a_1=0,\qquad d_1=0.1625,\qquad\alpha_1=\frac{\pi}{2}.$$

Substituting these values result in the following matrix:

$$
A_1 = \begin{bmatrix}
c_{q_1} & 0 & s_{q_1} & 0 \\
s_{q_1} & 0 & -c_{q_1} & 0 \\
0 & 1 & 0 & 0.1625 \\
0 & 0 & 0 & 1
\end{bmatrix}.
$$

We can repeat this process for the remaining five joints to obtain $A_2,\ldots,A_6$. The joint angles $q_i$ are kept as variables so that later they can be assigned according to the robot's configuration.

$$
A_2 = \begin{bmatrix}
c_{q_2} & -s_{q_2} & 0 & -0.425\,c_{q_2} \\
s_{q_2} & c_{q_2} & 0 & -0.425\,s_{q_2} \\
0 & 0 & 1 & 0 \\
0 & 0 & 0 & 1
\end{bmatrix}.
$$

$$
A_3 = \begin{bmatrix}
c_{q_3} & -s_{q_3} & 0 & -0.3922\,c_{q_3} \\
s_{q_3} & c_{q_3} & 0 & -0.3922\,s_{q_3} \\
0 & 0 & 1 & 0 \\
0 & 0 & 0 & 1
\end{bmatrix}.
$$

$$
A_4 = \begin{bmatrix}
c_{q_4} & 0 & s_{q_4} & 0 \\
s_{q_4} & 0 & -c_{q_4} & 0 \\
0 & 1 & 0 & 0.1333 \\
0 & 0 & 0 & 1
\end{bmatrix}.
$$

$$
A_5 = \begin{bmatrix}
c_{q_5} & 0 & -s_{q_5} & 0 \\
s_{q_5} & 0 & c_{q_5} & 0 \\
0 & -1 & 0 & 0.0997 \\
0 & 0 & 0 & 1
\end{bmatrix}.
$$

$$
A_6 = \begin{bmatrix}
c_{q_6} & -s_{q_6} & 0 & 0 \\
s_{q_6} & c_{q_6} & 0 & 0 \\
0 & 0 & 1 & 0.0996 \\
0 & 0 & 0 & 1
\end{bmatrix}.
$$

### Calculating the End-Effector Pose

Once we have all six matrices, we can combine them to obtain the forward kinematics of the UR5e:

$${}^0T_6 = A_1 \, A_2 \, A_3 \, A_4 \, A_5 \, A_6.$$

The resulting $4\times4$ matrix describes the pose of frame 6 relative to the base frame.

$$
\tiny
{}^0T_6 =
\begin{bmatrix}
c_{q_6}(c_{q_1}c_{q_5}c_{q_{234}}+s_{q_1}s_{q_5})-c_{q_1}s_{q_6}s_{q_{234}} &
-c_{q_6}c_{q_1}s_{q_{234}}-s_{q_6}(c_{q_1}c_{q_5}c_{q_{234}}+s_{q_1}s_{q_5}) &
c_{q_5}s_{q_1}-c_{q_1}c_{q_{234}}s_{q_5} &
-0.425\,c_{q_1}c_{q_2}-0.3922\,c_{q_1}c_{q_{23}}+0.1333\,s_{q_1}+0.0997\,c_{q_1}s_{q_{234}}-0.0996\,c_{q_1}c_{q_{234}}s_{q_5}+0.0996\,c_{q_5}s_{q_1} \\[6pt]
c_{q_6}(c_{q_5}c_{q_{234}}s_{q_1}-c_{q_1}s_{q_5})-s_{q_1}s_{q_6}s_{q_{234}} &
-c_{q_6}s_{q_1}s_{q_{234}}-s_{q_6}(c_{q_5}c_{q_{234}}s_{q_1}-c_{q_1}s_{q_5}) &
-c_{q_1}c_{q_5}-c_{q_{234}}s_{q_1}s_{q_5} &
-0.425\,c_{q_2}s_{q_1}-0.3922\,c_{q_{23}}s_{q_1}-0.1333\,c_{q_1}+0.0997\,s_{q_1}s_{q_{234}}-0.0996\,c_{q_{234}}s_{q_1}s_{q_5}-0.0996\,c_{q_1}c_{q_5} \\[6pt]
c_{q_{234}}s_{q_6}+c_{q_5}c_{q_6}s_{q_{234}} &
c_{q_6}c_{q_{234}}-c_{q_5}s_{q_6}s_{q_{234}} &
-s_{q_5}s_{q_{234}} &
0.1625-0.425\,s_{q_2}-0.3922\,s_{q_{23}}-0.0997\,c_{q_{234}}-0.0996\,s_{q_5}s_{q_{234}} \\[6pt]
0 & 0 & 0 & 1
\end{bmatrix}.
$$

Given any joint configuration $\mathbf q=[q_1,\ldots,q_6]^T$, we can calculate the corresponding end-effector pose by evaluating these matrices and multiplying them together.

## Implementation and Validation in MuJoCo

Finally, we check that this derivation matches the simulator by validating forward kinematics in MuJoCo. Recall that for a joint configuration $\mathbf q = [q_1,\ldots,q_6]^T$ we set $\theta_i = q_i$ in the UR5e DH table, build each link transform $A_i(\theta_i)$ from the standard-DH formula, and multiply them to obtain the end-effector pose relative to the base,

$$
{}^{0}T_{6}(\mathbf q) = A_1(q_1)\,A_2(q_2)\cdots A_6(q_6).
$$

For several choices of $\mathbf q$, we evaluate ${}^{0}T_{6}(\mathbf q)$ from that product and use it to place a semi-transparent ghost of the tool at the predicted position and orientation. We then drive the simulated arm to the same $\mathbf q$. If the DH model and MuJoCo agree, the solid end-effector should coincide with the ghost when the motion finishes.

<div class="fk-gif-row">
  <div>
    {% include figure.liquid loading="lazy" path="assets/blog/FK/pose_01.gif" class="img-fluid rounded z-depth-1 w-100" alt="FK validation: pose 1" %}
    <p class="caption">Pose 1</p>
  </div>
  <div>
    {% include figure.liquid loading="lazy" path="assets/blog/FK/pose_02.gif" class="img-fluid rounded z-depth-1 w-100" alt="FK validation: pose 2" %}
    <p class="caption">Pose 2</p>
  </div>
  <div>
    {% include figure.liquid loading="lazy" path="assets/blog/FK/pose_03.gif" class="img-fluid rounded z-depth-1 w-100" alt="FK validation: pose 3" %}
    <p class="caption">Pose 3</p>
  </div>
</div>

We can see that, for each configuration, the end-effector settles onto the ghost: the DH forward kinematics and MuJoCo agree on where the tool ends up.

## Wrapping Up Forward Kinematics

As we have seen, forward kinematics answers a direct question: given $\mathbf q$, where is the end-effector? For the UR5e we encoded the geometry in a DH table, formed each ${}^{i-1}T_i = A_i(\theta_i)$ with $\theta_i = q_i$, and chained them into ${}^{0}T_{6}(\mathbf q) = A_1(q_1)\cdots A_6(q_6)$. The result is a $4\times4$ matrix whose entries are sines and cosines of the joint angles (together with the fixed link parameters), which we can implement in code and verify in MuJoCo. For a fixed $\mathbf q$, that pose is unique, which is why validation is straightforward.

But, this is just half of what we need to be able to reach a point in space. In practice we usually specify a desired tool pose ${}^{0}T_{6}^{\,\mathrm{des}}$ and ask the opposite question: Which $\mathbf q$ achieves this given pose? The companion post on inverse kinematics will take that up next.
