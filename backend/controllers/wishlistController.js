import Wishlist from '../models/Wishlist.js';

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
export const getWishlist = async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id }).populate('wishlistItems.product');
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, wishlistItems: [] });
    }
    res.json(wishlist);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Add item to wishlist
// @route   POST /api/wishlist
// @access  Private
export const addToWishlist = async (req, res) => {
  const { productId } = req.body;
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      wishlist = new Wishlist({ user: req.user._id, wishlistItems: [] });
    }

    const itemExists = wishlist.wishlistItems.find(
      (item) => item.product.toString() === productId
    );

    if (!itemExists) {
      wishlist.wishlistItems.push({ product: productId });
      await wishlist.save();
      res.status(201).json(wishlist);
    } else {
      res.status(400).json({ message: 'Item already in wishlist' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Remove item from wishlist
// @route   DELETE /api/wishlist/:id
// @access  Private
export const removeFromWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (wishlist) {
      wishlist.wishlistItems = wishlist.wishlistItems.filter(
        (i) => i.product.toString() !== req.params.id
      );
      await wishlist.save();
      res.json(wishlist);
    } else {
      res.status(404).json({ message: 'Wishlist not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
