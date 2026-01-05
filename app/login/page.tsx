'use client'
import Loading from '@/src/components/Loading'
import { useAppData, user_service } from '@/src/context/AppContext'
import axios from 'axios'
import { ArrowRight, Mail } from 'lucide-react'
import { redirect, useRouter } from 'next/navigation'
import React, { useState } from 'react'
import toast from 'react-hot-toast'

const LoginPage = () => {
    const [email, setEmail] = useState<string>("")
    const [loading, setLoading] = useState<boolean>(false)
    const router = useRouter()
    const { isAuth, loading: userLoading } = useAppData()

    const handleSubmit = async (e: React.FormEvent<HTMLElement>): Promise<void> => {
        e.preventDefault()
        setLoading(true)
        try {
            const { data } = await axios.post(`${user_service}/api/v1/login`, { email })

            toast.success(data.message)
            router.push(`/verify?email=${email}`)
        }
        catch (err: any) {
            toast.error(err.response.data.message)
        }
        finally {
            setLoading(false)
        }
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
                        <div className='text-center mb-8'>
                            <div className='mx-auto w-20 h-20 bg-blue-600
                        rounded-lg flex items-center justify-center mb-6'>
                                <Mail size={40} className='text-white' />
                            </div>
                            <h1 className="bg-linear-to-r from-blue-600 via-green-500 to-indigo-400 inline-block text-transparent bg-clip-text text-4xl font-bold">
                                Welcome to NexusChat
                            </h1>
                            <p className='text-gray-300 text-lg'>
                                enter your mail for login
                            </p>
                        </div>

                        {/* Form */}
                        <form className='space-y-6' onSubmit={handleSubmit}>
                            {/* Email */}
                            <div>
                                <label htmlFor='email' className='mb-2 block text-sm font-medium text-gray-300'>
                                    Email Address
                                </label>
                                <input type='email' value={email} onChange={(e) => setEmail(e.target.value)}
                                    id="email" className='w-full px-4 py-4 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 
                                    ' placeholder='Enter your email' required />
                            </div>

                            {/* Button */}
                            <button type='submit' className=' text-white justify-center w-full bg-blue-600 flex items-center gap-2 hover:bg-blue-700'>
                                <span>
                                    Send verification code
                                </span>
                                <ArrowRight className='w-5 h-5' />
                            </button>


                        </form>
                    </div>
                </div>
            </div>
        </>
    )
}

export default LoginPage