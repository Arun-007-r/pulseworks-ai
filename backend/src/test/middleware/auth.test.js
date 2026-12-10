import requireAuth from "../../middleware/auth.js";
import { beforeEach, describe, expect, jest, test } from "@jest/globals";

describe("testing authentication requirement middleware", () => {
    let req, res, next;

    beforeEach(() => {
        req = { headers: {} };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
        };
        next = jest.fn();
    });

    test("auth head is missing", () => {
        requireAuth(req, res, next);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ message: "Login required" });
        expect(next).not.toHaveBeenCalled();
    });
   
    test("auth token sturcture is invalid", () => {
        req={
            headers:{
                authorization:"tokenGoesHere"
            }
        }
        requireAuth(req,res,next);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({message:"Login required"});
        expect(next).not.toHaveBeenCalled();
    })

    test("auth token sturcture is invalid", () => {
        req={
            headers:{
                authorization:"bearer tokenGoesHere"
            }
        }
        requireAuth(req,res,next);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({message:"Invalid or expired token"});
        expect(next).not.toHaveBeenCalled();
    })

   
})