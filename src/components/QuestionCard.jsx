function QuestionCard({ question, showAnswer, setShowAnswer }) {
  return (
    <div className="card"
      onClick={() => setShowAnswer(true)}
      >
      <h2>{question.category}</h2>

      <p>{question.question}</p>

      {!showAnswer ? (
          <p>Reveal Answer</p>
      ) : (
        <p className="answer">
          Answer: {question.answer}
        </p>
      )}
    </div>
  );
}

export default QuestionCard;