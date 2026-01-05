"use client"
import React, { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, Lock } from 'lucide-react'
import { redirect, useRouter, useSearchParams } from 'next/navigation'
import axios from 'axios'
import Cookies from 'js-cookie'
import { useAppData, user_service } from '@/src/context/AppContext'
import Loading from './Loading'
import toast from 'react-hot-toast'
const verifyOtp = () => {
    const { isAuth, setIsAuth, setUser, loading: userLoading } = useAppData()
    const searchParams = useSearchParams()
    const email: string = searchParams.get("email") || ""
    const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""])
    const [error, setError] = useState<string>("")
    const [resendLoading, setResendLoading] = useState(false)
    const [timer, setTimer] = useState(60)
    const inputRefs = useRef<Array<HTMLInputElement | null>>([])
    const router = useRouter()


    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => {
                setTimer((prev) => prev - 1)
            }, 1000)
            return () => clearInterval(interval)
        }
    }, [timer])

    const handleInputChange = (index: number, value: string): void => {
        if (value.length > 1) return
        const newOtp = [...otp]
        newOtp[index] = value
        setOtp(newOtp)
        setError("")
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus()
        }
    }

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLElement>): void => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus()
        }
    }

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>): void => {
        e.preventDefault()
        const pastedData = e.clipboardData.getData("text")
        const digits = pastedData.replace(/\D/g, "").slice(0, 6)
        if (digits.length === 6) {
            const newOtp = digits.split("")
            setOtp(newOtp)
            inputRefs.current[5]?.focus()
        }
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const otpString = otp.join("")
        if (otpString.length != 6) {
            setError("Please enter all 6 digits")
            return
        }
        setError("")
        try {
            const { data } = await axios.post(`${user_service}/api/v1/verify`,
                {
                    email,
                    otp: otpString
                }
            )
            toast.success(data.message)
            Cookies.set("token", data.token, {
                expires: 15,
                secure: false,
                path: "/"
            })
            setOtp(["", "", "", "", "", ""])
            inputRefs.current[0]?.focus()
            setUser(data.user)
            setIsAuth(true)
            // router.push("/")
        }
        catch (err: any) {
            setError(err.response.data.message)
        }
    }

    const handleResendOtp = async () => {
        setResendLoading(true)
        setError("")
        try {
            const { data } = await axios.post(`${user_service}/api/v1/login`, { email })
            toast.success(data.message)
            setTimer(60)

        } catch (error: any) {
            setError(error.response.data.message)
        }

    }

    const handleBack = () => {
        router.push("/login")
    }

    if (userLoading) {
        return <Loading />
    }

    if (isAuth) {
        redirect("/chat")
    }


    return (
        <>
            <div className='min-h-screen flex items-center justify-center bg-gray-700 '>
                <div className='max-w-md w-full'>
                    <div className='bg-gray-800 border-gray-700 rounded-lg p-8'>
                        <div className='text-center mb-8 relative'>
                            <button className='absolute top-0 left-0 p-2
                            text-gray-300 hover:text-white
                            '
                                onClick={handleBack}
                            >
                                <ChevronLeft className='w-6 h-6' />
                            </button>
                            <div className='mx-auto w-20 h-20 bg-blue-600
                                rounded-lg flex items-center justify-center mb-6'>
                                <Lock size={40} className='text-white' />
                            </div>
                            <h1 className="bg-linear-to-r from-blue-600 via-green-500 to-indigo-400 inline-block text-transparent bg-clip-text text-4xl font-bold">
                                NexusChat
                            </h1>
                            <p className='text-gray-300 text-lg'>
                                Verify your email
                                Sent 6-digit code to
                            </p>
                            <p className='text-blue-400 font-medium '>
                                {email}
                            </p>
                        </div>

                        {/* Form */}
                        <form className='space-y-6' onSubmit={handleSubmit}>
                            {/* Email */}
                            <div>
                                <label className='mb-4 text-center block text-sm font-medium text-gray-300'>
                                    Enter your 6-digit code here
                                </label>
                                <div className='flex justify-center in-checked:space-x-3'>
                                    {otp.map((digit, index) => (
                                        <input
                                            key={index}
                                            ref={(el: HTMLInputElement | null) => { inputRefs.current[index] = el }}
                                            type="text"
                                            maxLength={1}
                                            value={digit}
                                            onChange={(e) => handleInputChange(index, e.target.value)}
                                            onKeyDown={(e) => handleKeyDown(index, e)}
                                            onPaste={index === 0 ? handlePaste : undefined}
                                            className='w-12 h-12 text-center text-2xl bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition-colors'
                                        />
                                    ))}
                                </div>

                            </div>
                            {
                                error && (
                                    <div className='bg-red-900 border-red-700 rounded-lg p-3'>
                                        <p className='text-red-300 text-sm text-center'>
                                            {error}
                                        </p>
                                    </div>
                                )
                            }

                            {/* Button */}
                            <button type='submit' className=' text-white justify-center w-full bg-blue-600 flex items-center gap-2 hover:bg-blue-700'>
                                <span>
                                    Verify code
                                </span>
                                <ArrowRight className='w-5 h-5' />
                            </button>
                        </form>
                        <div className='text-center mt-6'>
                            <p className='text-gray-400 text-sm mb-4'>
                                Didn't recieve the code?
                            </p>
                            {timer > 0 ? <p className='text-gray-400 text-sm '>Resend code in {timer} seconds  </p>

                                :

                                <button className='text-blue-400 hover:text-blue-300 font-medium text-sm 
                                disabled:opacity-50
                                ' disabled={resendLoading}
                                    onClick={handleResendOtp}
                                > {resendLoading ? "Sending..." : "Resend Code"} </button>
                            }

                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default verifyOtp