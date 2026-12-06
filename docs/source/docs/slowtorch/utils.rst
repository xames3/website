.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-related-header: Where next?
:km-related-docs: /docs/slowtorch/types, /docs/slowtorch/tensor
:km-page-title: SlowTorch utilities
:km-page-description: Saving and loading, how SlowTorch tensors print and the
    helpers SlowTorch uses to put its names in place.
:km-page-type: article
:km-header-subheader: Saving, printing and a few helpers
:km-feedback-title: Is a utility missing?
:km-feedback-description: Tell me which one you'd want next.
:km-feedback-button: Tell me

.. _slowtorch-utils:

===============================================================================
:fa-icon:duotone:`toolbox` Utilities
===============================================================================

.. rst-class:: km-text-lead

    Saving, printing and a few helpers.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/slowtorch


These are the odds and ends: how to keep an object between runs, how many
decimals a tensor prints with, and the small helpers SlowTorch uses on its own
names. Every one of them is on ``slowtorch`` itself.

.. py:currentmodule:: slowtorch

.. _slowtorch-utils-save-and-load:

-------------------------------------------------------------------------------
Save and load.
-------------------------------------------------------------------------------

Both use :py:mod:`pickle`, as PyTorch's do:

.. code-block:: python

    >>> import slowtorch
    >>> slowtorch.save({"step": 3, "lr": 0.1}, "checkpoint.pt")
    >>> slowtorch.load("checkpoint.pt")
    {'step': 3, 'lr': 0.1}

.. py:function:: save(obj, f, pickle_module=pickle, pickle_protocol=2)

    Write ``obj`` to the file ``f``.

    :param obj: The object to save.
    :param f: The path of the file.
    :param pickle_module: The module that does the pickling, defaults to
        :py:mod:`pickle`.
    :param pickle_protocol: The pickle protocol, defaults to 2.

    .. note::

        A tensor can't be pickled yet, because its buffer is a ``ctypes``
        array that :py:mod:`pickle` can't find by name. Save
        :py:meth:`~slowtorch.Tensor.tolist` and make the tensor again when
        you load it.

.. py:function:: load(f, pickle_module=pickle, weights_only=None)

    Read an object that :py:func:`save` wrote.

    :param f: The path of the file.
    :param pickle_module: The module that does the unpickling, defaults to
        :py:mod:`pickle`.
    :param weights_only: Accepted to match PyTorch, and ignored.
    :returns: The object.

    .. warning::

        Only load files you trust. Unpickling a file can run any code in it.

.. _slowtorch-utils-printing:

-------------------------------------------------------------------------------
Printing.
-------------------------------------------------------------------------------

.. py:function:: set_printoptions(precision=None)

    Set how many decimals every tensor prints with.

    :param precision: The number of decimals, defaults to ``None``, which
        puts it back to 4.

    .. code-block:: python

        >>> x = slowtorch.tensor([1.23456789, 2.5])
        >>> x
        tensor([1.2346,    2.5])
        >>> slowtorch.set_printoptions(precision=2)
        >>> x
        tensor([1.23,  2.5])

.. _slowtorch-utils-helpers:

-------------------------------------------------------------------------------
Helpers.
-------------------------------------------------------------------------------

SlowTorch uses these on itself, so that each name shows up in the right place.
You can use them on your own code too.

.. py:function:: dtypecheck(dtype)

    Turn a value or a type into one of the three types SlowTorch computes in:
    ``float32``, ``int64`` or ``bool``.

    :param dtype: A :py:class:`dtype`, a Python number or ``None``.
    :returns: ``float32`` for ``None``, a float or any floating-point type,
        ``int64`` for an integer or any integer type, and ``bool`` for
        anything else.

    .. code-block:: python

        >>> slowtorch.dtypecheck(None)
        slowtorch.float32
        >>> slowtorch.dtypecheck(1)
        slowtorch.int64
        >>> slowtorch.dtypecheck(slowtorch.int8)
        slowtorch.int64

    .. note::

        It looks at values, not Python types, so ``dtypecheck(float)`` gives
        ``bool``. ``True`` gives ``int64``, because a ``bool`` is an ``int``
        in Python.

.. py:function:: typename(obj)

    Return the full name of an object's type. For a tensor it's meant to
    be the tensor name of its type, such as ``"slowtorch.FloatTensor"``.

    :param obj: The object to name.

    .. note::

        This raises a ``NameError`` for now, because it uses ``Tensor``
        without importing it.

.. py:decorator:: set_module(mod)

    Set ``__module__`` on a function or a class, so that it says it comes
    from ``mod``. This is why :py:class:`Tensor` says it's from
    ``slowtorch`` and not ``slowtorch.internal.tensor``.

    :param mod: The module name to show.

.. py:decorator:: function_dispatch

    Put a function or class on ``slowtorch`` itself and add it to
    ``__all__``. Every public name on these pages goes through it.
