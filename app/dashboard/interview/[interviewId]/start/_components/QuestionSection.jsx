import { Lightbulb, Volume2 } from 'lucide-react'
import React from 'react'

function QuestionSection({
  mockInterviewQuestion,
  activeQuestionIndex,
  setActiveQuestionIndex
}) {

  const textToSpeech = (text) => {

    if ('speechSynthesis' in window) {

      const speech = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(speech);

    } else {
      alert('Sorry, Your browser does not support text to speech')
    }
  }

  return mockInterviewQuestion && (
    <div className='p-3 border rounded-lg my-10'>

      <div className='flex flex-wrap gap-5'>

        {mockInterviewQuestion.map((question, index) => (

          <button
            key={index}
            onClick={() => setActiveQuestionIndex(index)}
            className={`w-23 py-4 px-4 border rounded-full text-sm text-center transition-colors
              
              ${activeQuestionIndex === index
                ? 'bg-blue-600 text-white border-primary'
                : 'bg-white text-gray-700 border-gray-300 hover:border-gray-500'
              }`}
          >
            Question #{index + 1}
          </button>

        ))}

      </div>

      <h2 className='my-5 text-md md:text-lg'>
        {mockInterviewQuestion[activeQuestionIndex]?.question}
      </h2>

      <Volume2
        className='cursor-pointer'
        onClick={() =>
          textToSpeech(
            mockInterviewQuestion[activeQuestionIndex]?.question
          )
        }
      />

      <div className='border rounded-lg p-5 bg-blue-100 mt-20'>

        <h2 className='flex gap-2 items-center text-blue-700'>
          <Lightbulb />
          <strong>Note:</strong>
        </h2>

        <h2 className='text-sm text-blue-700 my-2'>
          {process.env.NEXT_PUBLIC_QUESTION_NOTE}
        </h2>

      </div>

    </div>
  )
}

export default QuestionSection