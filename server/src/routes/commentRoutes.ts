import express from 'express';
import { deleteComment, getCommentCount, getComments, 
         postComment,
         updateComment

 } from '../controllers/commentController';
import { verifyToken } from '../controllers/authController';
import { validateCreateComment } from '../validation/validateCreateComment';
import { validateUpdateComment } from '../validation/validateUpdateComment';
import { isCommentOwner } from '../middleware/isCommentOwner';
import { isAdmin } from '../middleware/isAdmin';
import { isAdminOrCommentOwner } from '../middleware/isAdminOrCommentOwner';
import { getPostById, getPublishedPostById } from '../queries/postQueries';

const commentRouter = express.Router();

const requireVisiblePost: express.RequestHandler = async (req, res, next) => {
    const postId = Number(req.params.id);
    const findPost = res.locals.userRole === 'admin' ? getPostById : getPublishedPostById;
    if (!Number.isInteger(postId) || !(await findPost(postId))) {
        res.status(404).json({ message: 'Post not found' });
        return;
    }
    next();
};

//CREATE
commentRouter.post('/posts/:id/comments', verifyToken, validateCreateComment, requireVisiblePost, postComment)

//READ
commentRouter.get('/posts/:id/comments', verifyToken, requireVisiblePost, getComments)
commentRouter.get('/comments/count', verifyToken, isAdmin, getCommentCount)

//UPDATE
commentRouter.patch('/comments/:id', verifyToken, isCommentOwner, validateUpdateComment, updateComment)

//DELETE
commentRouter.delete('/comments/:id', verifyToken, isAdminOrCommentOwner, deleteComment)

export default commentRouter;