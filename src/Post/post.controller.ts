import requestService from "./post.service"
import { CreatePost, IQueryParams, IStatus, Post, UpdatePost } from "./post.types"
import { IControllerContract } from "./post.types"
import { PrismaClient } from "@prisma/client";
import { Request, Response } from "express";
const prisma = new PrismaClient();
const requestController: IControllerContract = {
    getPosts: async (req, res): Promise<void> => {
        const query: IQueryParams = {};
        if (req.query.skip) {
            query.skip = String(req.query.skip);
        }
        if (req.query.take){
            query.take = String(req.query.take);
        } 
        if (req.query.filter){
            query.filter = String(req.query.filter);
        }
        const response = await requestService.getPosts(query);
        if (response.status === "incorrect number"){
            res.status(400).json("Please, enter a correct number in parameters!");
            return;
        }
        res.status(200).json(response.data);
    },
    createPost: async (req, res): Promise<void> => {
            let data = req.body;
            const response: IStatus<CreatePost> = await requestService.createPost(data);
            if (response.status === "data incorrect"){
                res.status(422).json("Please, enter data correctly!");
                return;
            }
            res.status(201).json("Post created succesfuly!");
    },
    getPostById: async (req, res): Promise<void> => {
        const postId: number = Number(req.params.id);
        const response: IStatus<Post> = await requestService.getPostById(postId);
        if (response.status === "Problem with ID"){
            res.status(400).json("Please, enter a correct number in parameters!");
            return;
        }
        if (response.status === "Does not exist"){
            res.status(404).json("Post with this ID is not found!");
            return;
        }
        res.status(200).json(response.data);
    },
    updatePostById: async (req, res) => {
        const postId: number | undefined = Number(req.params.id)
        const post: UpdatePost = req.body
        const response: IStatus<UpdatePost> = await requestService.updatePostById(postId, post);
        if (response.status === "Does not exist") {
            res.status(404).json(response.message);
            return;
        }
        if (response.status === "Problem with ID"){
            res.status(400).json(response.message)
            return;
        }
        res.status(200).json(response.data);
    },
    deletePostById: async (req, res) => {
        const postId = Number(req.params.id)
        const response: IStatus<Post> = await requestService.deletePostById(postId)
        res.status(200).json(response.data)
    },
    createComment: async (req: Request, res: Response) => {
        const postId = Number(req.params.postId);
        const { body, userId } = req.body;

        const comment = await prisma.comment.create({
            data: {
            body,
            postId,
            authorId: userId,
            },
            include: {
            author: true,
            },
        });

        res.status(201).json(comment);
    },
      
    async likePost(req, res) {
    const { postId, userId } = req.params;

    const like = await prisma.postLike.create({
      data: {
        postId: Number(postId),
        userId: Number(userId),
      },
    });

    res.status(201).json(like);
  },

  async unlikePost(req, res) {
    const { postId, userId } = req.params;

    await prisma.postLike.delete({
      where: {
        userId_postId: {
          userId: Number(userId),
          postId: Number(postId),
        },
      },
    });

    res.status(204).send();
  },
} 

export default requestController