import React from 'react'

const Loading = () => {
    return (
        <div className='fixed inset-0 justify-center items-center flex bg-gray-900 min-h-screen'>
            <div className='h-12 w-12 border-4 border-white border-t-transparent
            rounded-full animate-spin'/>
        </div>
    )
}

export default Loading