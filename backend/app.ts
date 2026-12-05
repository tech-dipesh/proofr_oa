import express from "express"
import cors from "cors"
import "dotenv/config"

const PORT=process.env.PORT | 5000;
const app=express();
app.use(express.json())

app.get("/", (req: Request, res: Response)=>{
	return res.status(200).json("Hello World")
})


app.listen(PORT, ()=>console.log(`App is listening on ${PORT}`));

