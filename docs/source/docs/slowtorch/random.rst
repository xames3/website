.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-related-header: Where next?
:km-related-docs: /docs/slowtorch/creation, /docs/slowtorch/nn
:km-page-title: Random sampling in SlowTorch
:km-page-description: Seeds, generators and the functions that fill SlowTorch
    tensors with random numbers.
:km-page-type: article
:km-header-subheader: Seeds, generators and random tensors
:km-feedback-title: Is a distribution missing?
:km-feedback-description: Tell me which one you'd want next.
:km-feedback-button: Tell me

.. _slowtorch-random:

===============================================================================
:fa-icon:duotone:`dice` Random sampling
===============================================================================

.. rst-class:: km-text-lead

    Seeds, generators and random tensors.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/slowtorch

Random numbers in SlowTorch come from Python's own ``random`` module. A
:py:class:`~slowtorch.Generator` wraps one ``random.Random``, and every
function on this page uses the default one unless you give it another. Set a
seed and you get the same numbers every time:

.. code-block:: python

    >>> import slowtorch
    >>> slowtorch.manual_seed(42)
    <slowtorch._C.Generator object at 0x...>
    >>> slowtorch.rand(2, 3)
    tensor([[0.6394,  0.025,  0.275],
            [0.2232, 0.7365, 0.6767]])

The numbers won't match PyTorch's for the same seed, because the generator
underneath is a different one.

.. py:currentmodule:: slowtorch

.. _slowtorch-random-fill-a-tensor:

-------------------------------------------------------------------------------
Fill a tensor.
-------------------------------------------------------------------------------

Each of these takes a shape, a ``generator`` and the usual ``dtype``,
``device`` and ``requires_grad`` keywords that :doc:`creation` explains.

.. py:function:: rand(*size, generator=None, dtype=None, device=None, \
    requires_grad=False)

    Make a tensor of numbers drawn evenly from 0 up to, but not including, 1.

    :param size: The size of each dimension.
    :param generator: The generator to draw from, defaults to the default
        one.

.. py:function:: randn(*size, generator=None, dtype=None, device=None, \
    requires_grad=False)

    Make a tensor of numbers drawn from the normal distribution with mean 0
    and standard deviation 1.

    :param size: The size of each dimension.
    :param generator: The generator to draw from, defaults to the default
        one.
    :raises RuntimeError: If ``dtype`` isn't a floating-point type.

    .. code-block:: python

        >>> slowtorch.randn(2, 2)
        tensor([[ 0.3323, -0.2673],
                [ -0.217,  0.1159]])

.. py:function:: randint(low=0, high=None, size=None, generator=None, \
    dtype=None, device=None, requires_grad=False)

    Make a tensor of whole numbers drawn evenly from ``low`` up to, but not
    including, ``high``. With one number it's ``high``, as in PyTorch.

    :param low: The smallest number, defaults to 0.
    :param high: The number to stay below.
    :param size: The shape, as a tuple.
    :param generator: The generator to draw from, defaults to the default
        one.
    :returns: A tensor of type ``int64``.

    .. code-block:: python

        >>> slowtorch.randint(0, 10, (2, 3))
        tensor([[3, 3, 8],
                [9, 0, 8]])
        >>> slowtorch.randint(5, size=(4,))
        tensor([1, 4, 3, 1])

.. py:function:: randperm(n, generator=None, dtype=None, device=None, \
    requires_grad=False)

    Make a 1-D tensor of the numbers 0 to ``n - 1`` in a random order.

    :param n: How many numbers.
    :returns: A tensor of type ``int64``.

    .. code-block:: python

        >>> slowtorch.randperm(5)
        tensor([1, 4, 0, 2, 3])

.. py:function:: uniform_(tensor, a=0.0, b=1.0, generator=None)

    Fill ``tensor`` in place with numbers drawn evenly from ``a`` up to ``b``,
    and return it. :py:class:`slowtorch.nn.Linear` uses it to start its
    weights.

    :param tensor: The tensor to fill.
    :param a: The smallest number, defaults to 0.0.
    :param b: The number to stay below, defaults to 1.0.
    :param generator: The generator to draw from, defaults to the default
        one.
    :raises ValueError: If ``a`` isn't less than ``b``.

    .. code-block:: python

        >>> slowtorch.manual_seed(0)
        <slowtorch._C.Generator object at 0x...>
        >>> slowtorch.uniform_(slowtorch.zeros(2, 3), -1, 1)
        tensor([[ 0.6888,  0.5159, -0.1589],
                [-0.4822,  0.0225, -0.1901]])

    .. note::

        This only fills 2-D tensors for now. A tensor with any other number
        of dimensions comes back unchanged.

.. _slowtorch-random-seeds-and-generators:

-------------------------------------------------------------------------------
Seeds and generators.
-------------------------------------------------------------------------------

.. py:class:: Generator(device=None)

    A source of random numbers, built on one ``random.Random``. Each new one
    is seeded from the system and picks a number from 0 to 999 as its
    :py:meth:`initial_seed`.

    :param device: Where it lives, defaults to ``None``.

    .. code-block:: python

        >>> g = slowtorch.Generator()
        >>> g.manual_seed(7)
        <slowtorch._C.Generator object at 0x...>
        >>> slowtorch.rand(3, generator=g)
        tensor([0.3238, 0.1508, 0.6509])

    .. py:method:: manual_seed(seed)

        Seed the generator and return it.

        :param seed: Any whole number.

    .. py:method:: initial_seed()

        Return the number the generator picked when it was made.

        .. note::

            :py:meth:`manual_seed` doesn't change this number, so it isn't
            the seed you set.

    .. py:method:: seed()

        Another name for :py:meth:`initial_seed`. It doesn't reseed the
        generator.

    .. py:method:: get_state()

        Return the generator's state as a tensor.

        .. note::

            This raises a ``ValueError`` for now, because the state of
            ``random.Random`` doesn't fit in a tensor.

    .. py:method:: set_state(state)

        Put the generator back in a state from ``random.Random.getstate()``.

        :param state: The state to restore.

.. py:function:: manual_seed(seed)

    Seed the default generator and return it.

    :param seed: Any whole number.

.. py:function:: seed()

    Return the default generator's :py:meth:`~Generator.initial_seed`.

.. py:function:: get_rng_state()

    Return the default generator's state. See
    :py:meth:`Generator.get_state`.

.. py:function:: set_rng_state(new_state)

    Put the default generator back in ``new_state``. See
    :py:meth:`Generator.set_state`.

.. py:currentmodule:: slowtorch.random

.. py:data:: default_generator

    The generator every function uses when you don't pass one.
    ``slowtorch.default_generator`` is the same object.

.. py:function:: initial_seed()

    Another name for :py:func:`slowtorch.seed`. It's only in
    ``slowtorch.random``.

The others are in ``slowtorch.random`` too, so ``slowtorch.random.manual_seed``
and :py:func:`slowtorch.manual_seed` are the same function.
