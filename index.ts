import e from "express"

const app = e()

app.get("/", async(req, res) => {
    return res.json({message: "api runing"})
})

// generate otp endpoint



// verify otp endpoint



app.listen(3000,() => {
    console.log("api running")
})
