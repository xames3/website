.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-related-header: Where next?
:km-related-docs: /docs/slowtorch/nn-functional, /docs/slowtorch/optim
:km-page-title: slowtorch.nn
:km-page-description: Modules, layers, activations and losses for building
    and training neural networks with SlowTorch.
:km-page-type: article
:km-header-subheader: Modules, layers, activations and losses
:km-feedback-title: Is a layer missing?
:km-feedback-description: Tell me which one you'd want next.
:km-feedback-button: Tell me

.. _slowtorch-nn:

===============================================================================
:fa-icon:duotone:`circle-nodes` slowtorch.nn
===============================================================================

.. rst-class:: km-text-lead

    Modules, layers, activations and losses.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/slowtorch

A network in SlowTorch is a :py:class:`~slowtorch.nn.Module`, exactly as it is
in PyTorch: a class that holds its layers as attributes and says what to do
with them in ``forward``. Every layer, activation and loss on this page is a
module too, so they all go together:

.. code-block:: python

    >>> import slowtorch
    >>> import slowtorch.nn as nn
    >>> model = nn.Sequential(nn.Linear(2, 4), nn.ReLU(), nn.Linear(4, 1))
    >>> model
    Sequential(
      (0): Linear(in_features=2, out_features=4, bias=True)
      (1): ReLU()
      (2): Linear(in_features=4, out_features=1, bias=True)
    )

Each module does its work with a function from :doc:`nn-functional`. The
module keeps the settings and the weights, and the function does the maths.

.. py:currentmodule:: slowtorch.nn

.. _slowtorch-nn-containers:

-------------------------------------------------------------------------------
Build a network.
-------------------------------------------------------------------------------

.. tabs::

    .. tab:: A class of your own

        .. code-block:: python

            import slowtorch
            import slowtorch.nn as nn

            class Net(nn.Module):
                def __init__(self):
                    super().__init__()
                    self.fc = nn.Linear(2, 1)
                    self.act = nn.Sigmoid()

                def forward(self, x):
                    return self.act(self.fc(x))

            net = Net()

    .. tab:: Printed

        .. code-block:: text

            Net(
              (fc): Linear(in_features=2, out_features=1, bias=True)
              (act): Sigmoid()
            )

Setting a module or a :py:class:`Parameter` as an attribute registers it, so
``net.parameters()`` finds the weight and the bias of ``fc`` on its own.

.. py:class:: Module(*args, **kwargs)

    The base class for every layer and network. Subclass it, make your
    layers in ``__init__`` after calling ``super().__init__()`` and write
    :py:meth:`forward`.

    :raises TypeError: If you make a module that has no ``forward``.

    .. py:attribute:: training

        Whether the module is training. It starts ``True``.

    .. py:method:: forward(*input, **kwargs)
        :abstractmethod:

        Say what the module does with its input. Every subclass must write
        it.

    .. py:method:: __call__(*input, **kwargs)

        Run :py:meth:`forward`. Call the module, not ``forward``, as in
        PyTorch.

    .. py:method:: parameters(recurse=True)

        Yield every :py:class:`Parameter` of the module.

        :param recurse: Whether to include the parameters of the modules
            inside it, defaults to ``True``.

    .. py:method:: children()

        Yield the modules directly inside this one.

    .. py:method:: modules()

        Yield this module and every module inside it, at any depth.

    .. py:method:: zero_grad(set_to_none=True)

        Clear the gradient of every parameter, here and in every module
        inside.

        :param set_to_none: Whether to set each gradient to ``None``,
            defaults to ``True``. With ``False`` each gradient becomes a
            tensor with one zero, not zeros in the parameter's shape.

    .. py:method:: train(mode=True)

        Set :py:attr:`training` on this module and every module inside it,
        and return the module.

        :param mode: ``True`` to train and ``False`` to evaluate.

    .. py:method:: eval()

        Set :py:attr:`training` to ``False`` everywhere, the same as
        ``train(False)``.

.. py:class:: Sequential(*args)

    Run modules one after another, each on the output of the one before.

    :param args: The modules, in order.

    .. code-block:: python

        >>> len(model)
        3
        >>> [type(m).__name__ for m in model]
        ['Linear', 'ReLU', 'Linear']

    .. py:method:: forward(input)

        Pass ``input`` through every module in turn.

    .. py:method:: __len__()

        Return the number of modules.

    .. py:method:: __iter__()

        Yield the modules in order.

.. py:class:: Parameter(data=None, requires_grad=True)

    A :py:class:`~slowtorch.Tensor` that a module learns. Set one as an
    attribute of a module and :py:meth:`Module.parameters` finds it.

    :param data: The starting values, defaults to one number from
        :py:func:`slowtorch.randn`.
    :param requires_grad: Whether it gets a gradient, defaults to ``True``.

    .. code-block:: python

        >>> nn.Parameter(slowtorch.tensor([1., 2.]))
        Parameter containing:
        tensor([1., 2.], grad_fn=<CloneBackward0>)

    .. py:property:: data

        The tensor underneath.

.. _slowtorch-nn-layers:

-------------------------------------------------------------------------------
Layers.
-------------------------------------------------------------------------------

.. py:class:: Linear(in_features, out_features, bias=True, device=None, \
    dtype=None)

    Multiply the input by a weight matrix and add a bias, ``input @
    weight.T + bias``.

    :param in_features: The size of each input row.
    :param out_features: The size of each output row.
    :param bias: Whether to add a bias, defaults to ``True``.
    :param device: Where the weights live, defaults to the CPU.
    :param dtype: The type of the weights, defaults to ``float32``.

    .. code-block:: python

        >>> layer = nn.Linear(3, 2)
        >>> layer.weight.shape, layer.bias.shape
        (slowtorch.Size([2, 3]), slowtorch.Size([2]))
        >>> layer(slowtorch.ones(4, 3)).shape
        slowtorch.Size([4, 2])

    .. py:attribute:: weight
        :type: Parameter

        The weights, of shape ``(out_features, in_features)``.

    .. py:attribute:: bias
        :type: Parameter | None

        The bias, of shape ``(out_features,)``, or ``None``.

    .. py:method:: reset_parameters()

        Draw new weights and a new bias evenly from ``-k`` to ``k``, where
        ``k`` is ``1 / sqrt(in_features)``, as PyTorch does.

.. py:class:: Embedding(num_embeddings, embedding_dim, _weight=None, \
    _freeze=False, device=None, dtype=None)

    A table of vectors, one row for each index. The input is a tensor of
    indices and the output is their rows.

    :param num_embeddings: How many rows the table has.
    :param embedding_dim: The size of each row.
    :param _weight: A table to start from, defaults to numbers from
        :py:func:`slowtorch.randn`.
    :param _freeze: Whether to keep the table fixed during training,
        defaults to ``False``.

    .. code-block:: python

        >>> emb = nn.Embedding(5, 3)
        >>> emb(slowtorch.tensor([0, 4])).shape
        slowtorch.Size([2, 3])

.. py:class:: Flatten()

    Flatten the input into one dimension.

    .. note::

        It flattens everything, the first dimension too, so a batch of shape
        ``(2, 2, 3)`` becomes ``(12,)``. PyTorch keeps the first dimension
        and gives ``(2, 6)``.

.. py:class:: Identity()

    Return the input as it is. It's useful as a placeholder for a layer.

.. _slowtorch-nn-activations:

-------------------------------------------------------------------------------
Activations.
-------------------------------------------------------------------------------

Each one runs the function of the same name from :doc:`nn-functional`:

.. code-block:: python

    >>> nn.ReLU()(slowtorch.tensor([-1., 2.]))
    tensor([0., 2.])
    >>> nn.Softmax(dim=1)(slowtorch.tensor([[1., 2.]]))
    tensor([[0.269, 0.731]])

.. py:class:: ReLU()

    Set every negative element to zero. See
    :py:func:`slowtorch.nn.functional.relu`.

.. py:class:: ELU(alpha=1.0)

    Keep positive elements and bend negative ones to ``alpha * (exp(x) -
    1)``. See :py:func:`slowtorch.nn.functional.elu`.

    :param alpha: How far negative elements can go, defaults to 1.0.

.. py:class:: Tanh()

    Squash every element into -1 to 1. See
    :py:func:`slowtorch.nn.functional.tanh`.

.. py:class:: Sigmoid()

    Squash every element into 0 to 1. See
    :py:func:`slowtorch.nn.functional.sigmoid`.

.. py:class:: Softmax(dim=None)

    Turn the elements along ``dim`` into probabilities that add up to 1. See
    :py:func:`slowtorch.nn.functional.softmax`.

    :param dim: The dimension to work along, defaults to ``None``.

.. py:class:: LogSoftmax(dim=None)

    The logarithm of :py:class:`Softmax`. See
    :py:func:`slowtorch.nn.functional.log_softmax`.

    :param dim: The dimension to work along, defaults to ``None``.

.. _slowtorch-nn-losses:

-------------------------------------------------------------------------------
Losses.
-------------------------------------------------------------------------------

A loss is called with the prediction first and the target second, and gives
back a tensor you can call :py:meth:`~slowtorch.Tensor.backward` on:

.. code-block:: python

    >>> loss = nn.MSELoss()
    >>> loss(slowtorch.tensor([1., 2.]), slowtorch.tensor([1., 4.]))
    tensor(2.)

All four take ``reduction``, which says what to do with the loss of each
element:

.. list-table::
    :header-rows: 1
    :widths: 20 80

    * - Value
      - What you get
    * - ``"mean"``
      - The mean of the losses. It's the default.
    * - ``"sum"``
      - The sum of the losses.
    * - ``"none"``
      - The loss of each element, with nothing added up.

They also take ``size_average`` and ``reduce``, the names PyTorch used before
``reduction``, so old code still runs. SlowTorch ignores them.

.. py:class:: MSELoss(size_average=None, reduce=None, reduction="mean")

    The mean squared error between prediction and target. See
    :py:func:`slowtorch.nn.functional.mse_loss`.

.. py:class:: L1Loss(size_average=None, reduce=None, reduction="mean")

    The mean absolute error between prediction and target. See
    :py:func:`slowtorch.nn.functional.l1_loss`.

.. py:class:: NLLLoss(weight=None, size_average=None, reduce=None, \
    reduction="mean")

    The negative log likelihood, for log-probabilities and class indices.
    See :py:func:`slowtorch.nn.functional.nll_loss`.

    :param weight: Must be ``None``. Class weights aren't supported yet.
    :raises RuntimeError: If you pass a ``weight`` with one element. One
        with more elements raises a ``TypeError`` before it gets there.

.. py:class:: CrossEntropyLoss(weight=None, size_average=None, reduce=None, \
    reduction="mean")

    The cross entropy, for raw scores and class indices. See
    :py:func:`slowtorch.nn.functional.cross_entropy`.

    :param weight: Must be ``None``. Class weights aren't supported yet.
    :raises RuntimeError: If you pass a ``weight`` with one element. One
        with more elements raises a ``TypeError`` before it gets there.

    .. code-block:: python

        >>> loss = nn.CrossEntropyLoss()
        >>> loss(slowtorch.tensor([[2., 1., 0.1]]), slowtorch.tensor([0]))
        tensor(0.417)
