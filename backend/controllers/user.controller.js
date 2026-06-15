import { generateResponse } from "../config/openRouter.js";
import extractJson from "../utils/extractJson.js";

export const getCurrentUser = (req,res)=>{
  try{
    if(!req.user){
      return res.status(404).json({message:"user not found"});
    }
    res.status(200).json(req.user);
  } catch (error) {
    res.status(500).json({message: "Error fetching user"});
  }
}


// export const generateddemo = async(req,res)=>{
//   try {
//     const result = await generateResponse("helo")

//     // console.log("RESULT:", result)
//     // console.log("TYPE:", typeof result)

//     const data = await extractJson(result)

//     // console.log("DATA:", data)

//     return res.status(200).json(data)
//   } catch (error) {
//     console.log(error)
//     return res.status(500).json({message:error.message})
//   }
// }