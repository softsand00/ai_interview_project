"use client"

import React, { useState } from 'react'
import { chatSession } from "@/utils/GeminiAIModal";
import { useRouter } from 'next/navigation'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { Button } from "@/components/ui/button"
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { LoaderCircle } from 'lucide-react'
import { db } from '@/utils/db'
import { MockInterview } from '@/utils/schema'
import { v4 as uuidv4 } from 'uuid';
import moment from "moment";
import { useUser } from '@clerk/nextjs'

function AddNewInterview() {

  const [openDialog, setOpenDialog] = useState(false)

  const [jobPosition, setJobPosition] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [jobExperience, setJobExperience] = useState('');
  const [JsonResponse, setJsonResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const router=useRouter();
  const { user } = useUser();

  const onSubmit = async (e) => {

    e.preventDefault();

    try {

      setLoading(true);

      console.log(jobPosition, jobDesc, jobExperience);

      const InputPrompt =
        "Job Position: " + jobPosition +
        ", Job Description: " + jobDesc +
        ", Years of Experience: " + jobExperience +
        ", Depends on this information please give me " +
        process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT +
        " interview questions with answers in JSON format. Give question and answer as fields in JSON.";

      const result = await chatSession.sendMessage(InputPrompt);

      const MockJsonResp = result.response
        .text()
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();

      console.log(JSON.parse(MockJsonResp));

      setJsonResponse(MockJsonResp);

      if (MockJsonResp) {

        const resp = await db.insert(MockInterview)
          .values({
            mockId: uuidv4(),
            jsonMockResp: MockJsonResp,
            jobPosition: jobPosition,
            jobDesc: jobDesc,
            jobExperience: jobExperience,
            createdBy: user?.primaryEmailAddress?.emailAddress || "Unknown",
            createdAt: moment().format('DD-MM-YYYY')
          })
          .returning({ mockId: MockInterview.mockId })

      console.log("Insert ID:", resp);

if (resp?.length > 0) {
  setOpenDialog(false);

  router.push('/dashboard/interview/' + resp[0].mockId);
}

        setOpenDialog(false);
      }
      else {
        console.log("ERROR");
      }

    } catch (error) {
      console.log("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>

      {/* Add New Card */}
      <div
        className='p-10 border rounded-lg bg-secondary hover:scale-105 hover:shadow-md cursor-pointer transition-all'
        onClick={() => setOpenDialog(true)}
      >
        <h2 className='font-bold text-lg text-center'>
          + Add New
        </h2>
      </div>

      {/* Dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>

        <DialogContent className="max-w-xl">

          <DialogHeader>

            <DialogTitle className="text-2xl">
              Tell us more about your job interview
            </DialogTitle>

            <DialogDescription>

              <form onSubmit={onSubmit}>

                <div>
                  <p className='mb-4'>
                    Add details about your job position, tech stack,
                    and years of experience.
                  </p>

                  <div className='mb-4'>
                    <label>
                      Job Role / Job Position
                    </label>

                    <Input
                      placeholder="Ex. Full Stack Developer"
                      required
                      onChange={(event) =>
                        setJobPosition(event.target.value)
                      }
                    />
                  </div>

                  <div className='my-3'>
                    <label>
                      Job Description / Tech Stack
                    </label>

                    <Textarea
                      placeholder="Ex. React, Angular, NodeJs, MySQL etc"
                      required
                      onChange={(event) =>
                        setJobDesc(event.target.value)
                      }
                    />
                  </div>

                  <div className='my-3'>
                    <label>
                      Years of Experience
                    </label>

                    <Input
                      placeholder="Ex. 5"
                      type="number"
                      max="50"
                      required
                      onChange={(event) =>
                        setJobExperience(event.target.value)
                      }
                    />
                  </div>

                </div>

                {/* Buttons */}
                <div className='flex gap-5 justify-end mt-5'>

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setOpenDialog(false)}
                  >
                    Cancel
                  </Button>

                  <Button type="submit" disabled={loading}>

                    {loading ? (
                      <div className='flex items-center gap-2'>
                        <LoaderCircle className='animate-spin h-4 w-4' />
                        Generating From AI
                      </div>
                    ) : (
                      'Start Interview'
                    )}

                  </Button>

                </div>

              </form>

            </DialogDescription>

          </DialogHeader>

        </DialogContent>

      </Dialog>

    </div>
  )
}

export default AddNewInterview