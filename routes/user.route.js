const express = require('express');
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getUserStats,
  changePassword,
  updateProfilePicture
} = require('../controllers/userController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// All user routes require authentication
router.use(verifyToken);

// Admin only routes
router.get('/stats', checkRole(['admin']), getUserStats);
router.get('/', checkRole(['admin']), getUsers);
router.post('/', checkRole(['admin']), createUser);
router.delete('/:id', checkRole(['admin']), deleteUser);

// User routes (admin can access any, user can access self)
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.put('/:id/change-password', changePassword);
router.put('/:id/profile-picture', upload.single('photo'), updateProfilePicture);

module.exports = router;