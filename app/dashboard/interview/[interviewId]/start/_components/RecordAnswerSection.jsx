"use client"

import React, { useEffect, useState } from 'react'
import Webcam from 'react-webcam'
import Image from 'next/image'
import { Button } from "@/components/ui/button";
import useSpeechToText from 'react-hook-speech-to-text';
import { Mic } from 'lucide-react';
import { toast } from 'sonner';
import { chatSession } from '@/utils/GeminiAIModal';
import moment from 'moment';
import { useUser } from '@clerk/nextjs'
import { db } from '@/utils/db';
import { UserAnswer } from '@/utils/schema';


function RecordAnswerSection({
  mockInterviewQuestion,
  activeQuestionIndex,
  interviewData
}) {

  const [userAnswer, setUserAnswer] = useState('');
  const { user } = useUser();
  const [loading, setLoading] = useState(false);

  const {
    error,
    interimResult,
    isRecording,
    results,
    startSpeechToText,
    stopSpeechToText,
    setResults
  } = useSpeechToText({
    continuous: true,
    useLegacyResults: false
  });

  // Handle Speech Results
  useEffect(() => {
  results.map((result) => (
    setUserAnswer((prevAns) => prevAns + result?.transcript)
  ));
}, [results]);

  // Save Answer After Recording Stops
  useEffect(() => {
    if (!isRecording && userAnswer.length > 10) {
      UpdateUserAnswer();
    }
  }, [isRecording]);

  // Start / Stop Recording
  const StartStopRecording = async () => {

    if (isRecording) {

      stopSpeechToText();

      if (userAnswer?.length < 10) {
        setLoading(false);
        toast('Error while saving your answer, Please record again');
        return;
      }

    } else {
      startSpeechToText();
    }
  }

  // Save User Answer
  const UpdateUserAnswer = async () => {

    try {

      setLoading(true);

      const feedbackPrompt =
        "Question: " +
        mockInterviewQuestion[activeQuestionIndex]?.question +
        ", User Answer: " +
        userAnswer +
        ". Depends on question and user answer give interview feedback with rating and improvement suggestion in JSON format with rating and feedback fields.";

      const result = await chatSession.sendMessage(feedbackPrompt);

      const mockJsonResp = result.response
        .text()
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();

      console.log(mockJsonResp);

      const JsonFeedbackResp = JSON.parse(mockJsonResp);

      const resp = await db.insert(UserAnswer)
        .values({
          mockIdRef: interviewData?.mockId,
          question: mockInterviewQuestion[activeQuestionIndex]?.question,
          correctAns: mockInterviewQuestion[activeQuestionIndex]?.answer,
          userAns: userAnswer,
          feedback: JsonFeedbackResp?.feedback,
          rating: JsonFeedbackResp?.rating,
          userEmail: user?.primaryEmailAddress?.emailAddress,
          createdAt: moment().format('DD-MM-YYYY')
        });

      if (resp) {
        toast('User Answer recorded successfully');
          setUserAnswer('');
          setResults([]);
      }

      setResults([]);

    

    } catch (e) {
      console.log(e);
     
    }

    setLoading(false);
  }

  return (
    <div className='flex items-center justify-center flex-col'>

      <div className='flex flex-col mt-20 justify-center items-center bg-secondary rounded-lg p-5 relative'>

        <Image
          src={'/webcam1.png'}
          width={200}
          height={200}
          className='absolute'
          alt="web"
        />

        <Webcam
          mirrored={true}
          audio={false}
          style={{
            height: 300,
            width: '100%',
            zIndex: 10,
          }}
        />

      </div>

      <Button
        disabled={loading}
        variant="outline"
        className="my-10"
        onClick={StartStopRecording}
      >

        {isRecording ? (
          <h2 className='text-red-600 flex gap-2'>
            <Mic />
            Stop Recording
          </h2>
        ) : (
          'Record Answer'
        )}

      </Button>

    

    </div>
  )
}

export default RecordAnswerSection