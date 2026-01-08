// Create a new file: src/pages/Quiz/QuizTest.tsx
import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';

const QuizTest = () => {
  const { quizId } = useParams<{ quizId: string }>();
  
  useEffect(() => {
    console.log('✅ QuizTest component mounted with quizId:', quizId);
  }, [quizId]);
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-green-600 mb-4">✅ Navigation Successful!</h1>
        <p className="text-xl text-gray-700">Quiz ID: {quizId}</p>
        <p className="text-gray-600 mt-2">If you can see this, navigation is working.</p>
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700">
            Now test the actual QuizAttempt component by clicking this link:
            <a 
              href={`/quiz/attempt/${quizId}`}
              className="ml-2 text-blue-600 font-semibold hover:underline"
            >
              Go to QuizAttempt
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default QuizTest;