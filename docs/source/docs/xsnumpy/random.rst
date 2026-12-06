.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-related-header: Where next?
:km-related-docs: /docs/xsnumpy/creation, /docs/xsnumpy/utils
:km-page-title: Random sampling in xsNumPy
:km-page-description: default_rng and the Generator it gives you, for random
    floats, integers and normal samples in xsNumPy.
:km-page-type: article
:km-header-subheader: default_rng and its Generator
:km-feedback-title: Is a distribution missing?
:km-feedback-description: Tell me which one you'd want next.
:km-feedback-button: Tell me

.. _xsnumpy-random:

===============================================================================
:fa-icon:duotone:`dice` Random sampling
===============================================================================

.. rst-class:: km-text-lead

    default_rng and its Generator.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/xsnumpy


xsNumPy does random numbers the modern NumPy way: ask
:py:func:`~xsnumpy.random.default_rng` for a
:py:class:`~xsnumpy.random.Generator`, and ask the generator for numbers. Give
it a seed and you get the same numbers every time:

.. code-block:: python

    >>> import xsnumpy as np
    >>> rng = np.random.default_rng(42)
    >>> rng
    Generator(PCG64)
    >>> rng.random()
    0.6394267984578837
    >>> rng.random(3)
    array([ 0.025,  0.275, 0.2232])

The numbers come from Python's own ``random`` module, so they won't match
NumPy's for the same seed. The ``PCG64`` in the name is only there to match
NumPy's printout.

.. py:currentmodule:: xsnumpy.random

.. py:function:: default_rng(seed=None)

    Make a new :py:class:`Generator`.

    :param seed: Any whole number, defaults to ``None``, which seeds it from
        the system.
    :returns: A new generator.

.. py:class:: BitGenerator(seed=None)

    The source of random bits under a :py:class:`Generator`. It's Python's
    ``random.Random`` under NumPy's name.

.. py:class:: Generator(bit_generator)

    Draw random numbers from a :py:class:`BitGenerator`. Make one with
    :py:func:`default_rng`.

    :param bit_generator: The source of random bits.

    Each method takes a ``size``. With ``None`` you get one Python number,
    with an integer a 1-D array of that length, and with a tuple an array of
    that shape. Anything else raises a ``TypeError``.

    .. note::

        A ``size`` with more than 2 dimensions repeats each number along the
        last dimension for now.

    .. py:method:: random(size=None, dtype=None)

        Draw floats evenly from 0 up to, but not including, 1.

        :param size: The shape of the result, defaults to ``None``.
        :param dtype: The type of the result, defaults to ``float64``.

        .. code-block:: python

            >>> rng.random((2, 2))
            array([[0.7365, 0.6767],
                   [0.8922, 0.0869]])

    .. py:method:: integers(low, high=None, size=None)

        Draw whole numbers evenly from ``low`` up to, but not including,
        ``high``. With only ``low`` it's ``high``, and ``low`` is 0.

        :param low: The smallest number.
        :param high: The number to stay below, defaults to ``None``.
        :param size: The shape of the result, defaults to ``None``.
        :returns: One ``int``, or an array of type ``int32``.

        .. code-block:: python

            >>> rng.integers(10)
            6
            >>> rng.integers(0, 10, size=4)
            array([0, 0, 1, 3], dtype=int32)

    .. py:method:: normal(loc=0.0, scale=1.0, size=None)

        Draw numbers from the normal distribution.

        :param loc: The mean, defaults to 0.0.
        :param scale: The standard deviation, defaults to 1.0.
        :param size: The shape of the result, defaults to ``None``.

        .. code-block:: python

            >>> rng.normal()
            0.14759598253598957
            >>> rng.normal(0, 1, size=3)
            array([ 1.3494, -1.4707, -0.5956])
