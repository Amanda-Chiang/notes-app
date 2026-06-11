import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const app = express();

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

app.use(express.json())
app.use(cors())

app.get("/api/notes", async(req, res) => {
    const notes = await prisma.note.findMany();
    res.json(notes);
})

app.post("/api/notes", async(req, res) => {
    const { title, content } = req.body;

    if (!title || !content) {
        return res 
            .status(400)
            .send("title and content fields required");
    }
    try {
        const note = await prisma.note.create({
        data: { title, content }
        })
        res.json(note);
    } catch (error) {
        res
            .status(500)
            .send("Oops something went wrong");
    }
});

// : means placeholder
app.put("/api/notes/:id", async (req,res)=> {
    const { title, content } = req.body;
    const id = parseInt(req.params.id);

    if (!title || !content) {
        return res 
            .status(400)
            .send("title and content fields required");
    }

    if (!id || isNaN(id)) {
        return res 
            .status(400)
            .send("ID must be a valid number");
    }

    try {
        const updatedNote = 
            await prisma.note.update({
                where: { id },
                data: { title, content }
            })
        res.json(updatedNote)
    } catch (error) {
        res
        .status(500)
        .send("oops, something went wrong");
    }
});

app.delete("/api/notes/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (!id || isNaN(id)) {
        return res 
            .status(400)
            .send("ID must be a valid number");
    }

    try {
        await prisma.note.delete({
            where: { id }
        });
        res.status(204).send();
    } catch (error) {
        res
        .status(500)
        .send("oops, something new went wrong");
    }
})

app.listen(5001, ()=> {
    console.log("server running on localhost: 5001");
});

