import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../firebase.js";
import axios from "axios";
import { serverUrl } from "../App.jsx";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice.js";
const LoginModel = ({ open, onClose }) => {
  const dispatch = useDispatch();
  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const { data } = await axios.post(
        `${serverUrl}/api/auth/google`,
        {
          uid: result.user.uid,
          name: result.user.displayName,
          email: result.user.email,
          avatar: result.user.photoURL,
        },
        { withCredentials: true },
      );
      dispatch(setUserData(data));
      onClose();
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-100 backdrop-blur-sm px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          exit={{ opacity: 0, transition: { duration: 0.7 } }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0, y: 60 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 40 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="relative w-full max-w-md p-[1px] rounded-3xl bg-linear-to-r from-purple-600/50 to-blue-600/50 shadow-lg to-transparent"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative rounded-3xl bg-[#0b0b0b] border border-white/10 shadow-[0_30px_120px_rgba(0,0,0,0.8)] overflow-hidden">
              <motion.div
                animate={{ opacity: [0.2, 0.35, 0.2] }}
                transition={{ duration: 6, repeat: Infinity, delay: 2 }}
                className="absolute -bottom-32 -right-32 w-80 h-80 bg-blue-500/25 blur-[140px]"
              />
              <motion.div />
              <button
                className="absolute top-5 right-5 z-20 text-zinc-500 hover:text-white transition text-lg cursor-pointer"
                onClick={onClose}
              >
                X
              </button>

              <div className="relative px-8 py-14 pb-10 text-center ">
                <h1 className="inline-block mb-4 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-zinc-400">
                  AI-powered Website Builder
                </h1>
                <h2 className="text-3xl font-semibold leading-tight mb-3.5 space-x-2">
                  Welcome to{" "}
                  <span className="bg-linear-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent text-2xl font-bold ">
                    GenWeb.ai
                  </span>
                </h2>

                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="group relative w-full h-11 rounded-xl bg-white text-black font-semibold shadow-2xl overflow-hidden "
                  onClick={handleGoogleLogin}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-zinc-100 to-white opacity-0 group-hover:opacity-100 transition" />
                  {/* <img src="" alt="" /> */}
                  <div className="relative flex items-center justify-center gap-3  font-bold">
                    <FcGoogle className="h-6 w-6" /> Continue with Google
                  </div>
                </motion.button>

                <div className="flex items-center gap-3 my-8">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-xs text-zinc-500 tracking-wide">
                    Secure Login
                  </span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <p className="text-xs text-zinc-500 leading-relaxed">
                  By continuing, you agree to our{" "}
                  <span className="underline cursor-pointer hover:text-zinc-300">
                    Terms of Service
                  </span>{" "}
                  and{" "}
                  <span className="underline cursor-pointer hover:text-zinc-300">
                    Privacy Policy
                  </span>
                  .
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoginModel;
