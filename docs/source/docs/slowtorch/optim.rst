.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-related-header: Where next?
:km-related-docs: /docs/slowtorch/nn, /docs/slowtorch/tensor
:km-page-title: slowtorch.optim
:km-page-description: The SlowTorch optimiser base class and stochastic
    gradient descent with momentum, Nesterov and weight decay.
:km-page-type: article
:km-header-subheader: Optimiser and SGD
:km-feedback-title: Is an optimiser missing?
:km-feedback-description: Tell me which one you'd want next.
:km-feedback-button: Tell me

.. _slowtorch-optim:

===============================================================================
:fa-icon:duotone:`chart-line-down` slowtorch.optim
===============================================================================

.. rst-class:: km-text-lead

    Optimiser and SGD.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/slowtorch

An optimiser holds a model's parameters and moves each one a little against
its gradient every time you call :py:meth:`~slowtorch.optim.Optimiser.step`.
With :doc:`nn` and a loss, that's everything a training loop needs. This one
fits a line to four points:

.. code-block:: python

    import slowtorch
    import slowtorch.nn as nn
    import slowtorch.optim as optim

    slowtorch.manual_seed(0)
    model = nn.Linear(1, 1)
    opt = optim.SGD(model.parameters(), lr=0.1)
    loss_fn = nn.MSELoss()

    X = slowtorch.tensor([[1.], [2.], [3.], [4.]])
    Y = slowtorch.tensor([[3.], [5.], [7.], [9.]])

    for _ in range(200):
        opt.zero_grad()
        loss = loss_fn(model(X), Y)
        loss.backward()
        opt.step()

After 200 steps the weight is ``1.9995`` and the bias ``1.0014``, close to the
``2x + 1`` the points came from.

.. py:currentmodule:: slowtorch.optim

.. _slowtorch-optim-the-base-class:

-------------------------------------------------------------------------------
The base class.
-------------------------------------------------------------------------------

.. py:class:: Optimiser(params, defaults)

    The base class for every optimiser. A subclass gives its settings as
    ``defaults`` and writes :py:meth:`step`. ``Optimizer`` is another name
    for it, with PyTorch's spelling.

    :param params: The parameters to optimise, such as
        ``model.parameters()``.
    :param defaults: The settings, such as ``{"lr": 0.1}``.
    :raises ValueError: If ``params`` is empty.

    .. note::

        All the parameters go in one group. PyTorch also takes a list of
        groups, each with its own settings, and SlowTorch doesn't yet.

    .. py:attribute:: param_groups
        :type: list[dict]

        The groups of parameters, each a ``dict`` with ``"params"`` and every
        setting.

    .. py:attribute:: defaults
        :type: dict

        The settings each group starts with.

    .. py:attribute:: state
        :type: dict

        What the optimiser remembers about each parameter between steps,
        such as a momentum buffer.

    .. py:method:: zero_grad(set_to_none=True)

        Clear the gradient of every parameter. Call it before each
        :py:meth:`~slowtorch.Tensor.backward`, so gradients don't add up
        from one step to the next.

        :param set_to_none: Whether to set each gradient to ``None``,
            defaults to ``True``. With ``False`` each gradient becomes a
            tensor with one zero, not zeros in the parameter's shape.

    .. py:method:: step(closure=None)
        :abstractmethod:

        Update every parameter once.

        :param closure: A function that works out the loss again, for
            optimisers that need it.
        :raises NotImplementedError: If the subclass doesn't write it.

.. py:class:: Optimizer(params, defaults)

    Another name for :py:class:`Optimiser`.

.. _slowtorch-optim-sgd:

-------------------------------------------------------------------------------
Stochastic gradient descent.
-------------------------------------------------------------------------------

.. py:class:: SGD(params, lr=0.001, momentum=0.0, dampening=0.0, \
    weight_decay=0.0, nesterov=False, *, maximise=False, foreach=None, \
    differentiable=None)

    Move each parameter against its gradient, with momentum, Nesterov
    momentum and weight decay if you want them. Each step works out:

    .. code-block:: text

        grad = grad + weight_decay * param
        velocity = momentum * velocity + (1 - dampening) * grad
        update = grad + momentum * velocity if nesterov else velocity
        param = param - lr * update

    On the first step the velocity is the gradient, as in PyTorch.

    :param params: The parameters to optimise.
    :param lr: How far to move, defaults to 0.001. It can be a tensor with
        one element.
    :param momentum: How much of the last update to carry on, defaults to
        0.0.
    :param dampening: How much to hold back the new gradient in the
        momentum, defaults to 0.0.
    :param weight_decay: How hard to pull each parameter towards zero,
        defaults to 0.0.
    :param nesterov: Whether to use Nesterov momentum, defaults to
        ``False``.
    :param maximise: Whether to climb the loss instead of going down it,
        defaults to ``False``. PyTorch spells it ``maximize``.
    :param foreach: Accepted to match PyTorch, and ignored.
    :param differentiable: Accepted to match PyTorch, and ignored.
    :raises ValueError: If ``lr``, ``momentum`` or ``weight_decay`` is
        negative, if ``lr`` is a tensor with more than one element, or if
        ``nesterov`` is on without momentum or with dampening.

    .. code-block:: python

        >>> optim.SGD(model.parameters(), lr=-1)
        Traceback (most recent call last):
          ...
        ValueError: Invalid learning rate: -1
        >>> optim.SGD(model.parameters(), lr=0.1, nesterov=True)
        Traceback (most recent call last):
          ...
        ValueError: Nesterov momentum requires a momentum and zero dampening

    .. py:method:: step(closure=None)

        Update every parameter that has a gradient once. Parameters without
        one are left as they are.

        :param closure: Ignored for now.
