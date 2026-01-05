"use client"
import Loading from "@/src/components/Loading"
import VerifyOtp from "@/src/components/VerifyOtp"
import { Suspense } from "react"
const verifyPage = () => {

    return (
        <Suspense fallback={<Loading />}>
            <VerifyOtp />
        </Suspense>
    )
}

export default verifyPage