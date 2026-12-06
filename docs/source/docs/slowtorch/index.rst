.. Author: Akshay Mestry <xa@mes3.dev>
.. Created on: 23 November 2026
.. Last updated on: 23 November 2026

:km-page-title: SlowTorch
:km-page-description: A small PyTorch written in pure Python, with tensors,
    automatic gradients, layers, losses and an optimiser.
:km-page-type: article
:km-header-subheader: PyTorch, rebuilt in pure Python.
:km-feedback-title: I'd love to hear your feedback.
:km-feedback-description: Let me know what you think of SlowTorch.
:km-feedback-button: Share feedback
:km-feedback-icon: fa-message-exclamation
:km-feedback-split:

.. _slowtorch-docs:

===============================================================================
:fa-icon:duotone:`fire-flame-curved fa-swap-opacity` SlowTorch
===============================================================================

.. rst-class:: km-text-lead

    PyTorch's tensors, gradients and layers, written again in pure Python so
    you can read every line.

.. byline:: @xames3
    :avatar: https://avatars.githubusercontent.com/u/90549089?v=4
    :target: https://github.com/xames3/slowtorch

SlowTorch is a small PyTorch in pure Python. It has a tensor that keeps track
of how it was made, so it can work out its own gradients, and on top of that
the layers, losses and optimiser you need to train a small network. It doesn't
need anything outside the standard library, and it isn't fast. That's the
point: when you want to know what ``loss.backward()`` really does, every step
is right there in Python.

.. repository:: xames3/slowtorch

    A subset of core PyTorch features re-built in pure Python.

.. _slowtorch-a-taste-of-it:

-------------------------------------------------------------------------------
A taste of it.
-------------------------------------------------------------------------------

If you've written PyTorch, you've written SlowTorch. Swap the import and the
rest reads the same:

.. columns:: 2
    :gap: medium
    :valign: top

    .. column::

        .. tabs::

            .. tab:: pip

                ``pip install slowtorch``

            .. tab:: From the source

                ``pip install git+https://github.com/xames3/slowtorch``

    .. column::

        .. accordion:: What do I need?

            Python 3.10 or newer. Nothing else, not even NumPy.

.. code-block:: python

    >>> import slowtorch
    >>> a = slowtorch.tensor([[1., 2.], [3., 4.]], requires_grad=True)
    >>> b = (a * a).sum()
    >>> b
    tensor(30., requires_grad=True)
    >>> b.backward()
    >>> a.grad
    tensor([[2., 4.],
            [6., 8.]], grad_fn=<AddBackward0>)

.. _slowtorch-the-reference:

-------------------------------------------------------------------------------
The reference.
-------------------------------------------------------------------------------

The pages below follow PyTorch's own reference, so if you know where something
lives in ``torch``, you'll find it in the same place here.

.. block:: Tensors
    :size: medium
    :doc: tensor
    :preheader: :fa-icon:regular:`cube` Start here

    ``slowtorch.Tensor``, its attributes and methods, and how ``backward``
    walks the graph.

.. block:: Creating tensors
    :size: medium
    :doc: creation
    :preheader: :fa-icon:regular:`wand-magic-sparkles` Make one

    ``tensor``, ``zeros``, ``arange``, ``linspace``, ``cat`` and the rest.

.. block:: Random sampling
    :size: medium
    :doc: random
    :preheader: :fa-icon:regular:`dice` Roll the dice

    Seeds, generators and tensors full of random numbers.

.. block:: slowtorch.nn
    :size: medium
    :doc: nn
    :preheader: :fa-icon:regular:`circle-nodes` Build a network

    ``Module``, ``Sequential``, layers, activations and losses.

.. block:: slowtorch.nn.functional
    :size: medium
    :doc: nn-functional
    :preheader: :fa-icon:regular:`function` The maths

    Maths, reductions, activations and losses, as functions.

.. block:: slowtorch.optim
    :size: medium
    :doc: optim
    :preheader: :fa-icon:regular:`chart-line-down` Train it

    ``Optimiser`` and ``SGD``, with momentum and weight decay.

.. block:: Types and devices
    :size: medium
    :doc: types
    :preheader: :fa-icon:regular:`tags` What's in it

    ``dtype``, ``device`` and the names SlowTorch gives them.

.. block:: Utilities
    :size: medium
    :doc: utils
    :preheader: :fa-icon:regular:`toolbox` Odds and ends

    ``save``, ``load`` and how tensors print.

.. _slowtorch-why-i-wrote-it:

-------------------------------------------------------------------------------
Why I wrote SlowTorch.
-------------------------------------------------------------------------------

After :doc:`xsNumPy </journal/rebuilding-xsnumpy>`, I did the same for
PyTorch. I wanted a way to learn how tensors and automatic gradients work, and
a way for others to explore multidimensional arrays from the ground up.
SlowTorch owes its design to the people who built PyTorch. It isn't a
replacement for PyTorch by any stretch. It's an homage to it.

.. toctree::
    :hidden:
    :maxdepth: 1
    :caption: Reference

    tensor
    creation
    random
    nn
    nn-functional
    optim
    types
    utils
