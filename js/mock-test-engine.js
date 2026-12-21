
/* =========================================================
   LEARNOVA.AI
   MOCK TEST ENGINE
   File: js/mock-test-engine.js
   ========================================================= */

(function () {
    "use strict";

    const STORAGE_KEY = "learnova_active_attempt";

    let activeAttempt = null;
    let activeQuestions = [];
    let isSubmitting = false;

    function getSupabase() {
        const client = window.learnovaSupabase;

        if (!client) {
            throw new Error(
                "LEARNOVA Supabase client is not initialized. " +
                "Check the Supabase connection in script.js."
            );
        }

        return client;
    }

    function saveLocalAttempt(data) {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );
        } catch (error) {
            console.warn("Could not save local attempt:", error);
        }
    }

    function clearLocalAttempt() {
        localStorage.removeItem(STORAGE_KEY);
        activeAttempt = null;
        activeQuestions = [];
    }

    function getSavedAttempt() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved ? JSON.parse(saved) : null;
        } catch (error) {
            return null;
        }
    }

    async function start(mockTestId) {
        if (!mockTestId) {
            throw new Error("Mock test ID is required.");
        }

        const supabase = getSupabase();

        // 1. Verify signed-in user
        const {
            data: authData,
            error: authError
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!authData.user) {
            throw new Error("Please log in before starting a test.");
        }

        // 2. Start or resume the attempt
        const {
            data: startData,
            error: startError
        } = await supabase.rpc(
            "learnova_start_mock_test",
            {
                p_mock_test_id: mockTestId
            }
        );

        if (startError) throw startError;

        if (!startData || !startData.success || !startData.attempt_id) {
            throw new Error("Could not start the mock test.");
        }

        // 3. Load questions without answer keys
        const {
            data: questionRows,
            error: questionError
        } = await supabase
            .from("mock_test_questions")
            .select(`
                question_order,
                marks,
                negative_marks,
                questions (
                    id,
                    question_text,
                    question_format,
                    options,
                    difficulty
                )
            `)
            .eq("mock_test_id", mockTestId)
            .order("question_order", { ascending: true });

        if (questionError) throw questionError;

        if (!questionRows || questionRows.length === 0) {
            throw new Error("No questions are available for this test.");
        }

        const questions = questionRows.map(function (row) {
            if (!row.questions) {
                throw new Error("A test question could not be loaded.");
            }

            return {
                id: row.questions.id,
                question_order: row.question_order,
                question_text: row.questions.question_text,
                question_format: row.questions.question_format,
                options: row.questions.options,
                difficulty: row.questions.difficulty,
                marks: row.marks,
                negative_marks: row.negative_marks
            };
        });

        // 4. Load saved answers for this attempt
        const {
            data: savedAnswers,
            error: answerError
        } = await supabase
            .from("test_attempt_answers")
            .select(`
                question_id,
                selected_answer,
                is_marked_for_review
            `)
            .eq("attempt_id", startData.attempt_id);

        if (answerError) throw answerError;

        const answerMap = {};

        (savedAnswers || []).forEach(function (answer) {
            answerMap[answer.question_id] = {
                selected_answer: answer.selected_answer,
                is_marked_for_review:
                    answer.is_marked_for_review
            };
        });

        activeAttempt = {
            attempt_id: startData.attempt_id,
            mock_test_id: mockTestId,
            started_at: startData.started_at || new Date().toISOString(),
            duration_minutes: startData.duration_minutes,
            total_marks: startData.total_marks,
            total_questions: startData.total_questions
        };

        activeQuestions = questions.map(function (question) {
            const saved = answerMap[question.id];

            return {
                ...question,
                selected_answer: saved
                    ? saved.selected_answer
                    : null,
                is_marked_for_review: saved
                    ? saved.is_marked_for_review
                    : false
            };
        });

        saveLocalAttempt(activeAttempt);

        return {
            success: true,
            attempt: { ...activeAttempt },
            questions: activeQuestions.map(q => ({ ...q })),
            resumed: startData.existing_attempt === true
        };
    }

    async function saveAnswer(questionId, selectedAnswer) {
        if (!activeAttempt) {
            throw new Error("No active mock test.");
        }

        const question = activeQuestions.find(
            q => q.id === questionId
        );

        if (!question) {
            throw new Error("Question not found in this test.");
        }

        if (selectedAnswer === null || selectedAnswer === undefined) {
            throw new Error("Select an answer before saving.");
        }

        const supabase = getSupabase();

        const {
            data,
            error
        } = await supabase.rpc(
            "learnova_save_mock_answer",
            {
                p_attempt_id: activeAttempt.attempt_id,
                p_question_id: questionId,
                p_selected_answer: selectedAnswer
            }
        );

        if (error) throw error;

        if (!data || !data.success) {
            throw new Error("Answer could not be saved.");
        }

        question.selected_answer = selectedAnswer;

        return {
            success: true,
            question_id: questionId,
            selected_answer: selectedAnswer
        };
    }

    async function submit(timeTakenSeconds) {
        if (!activeAttempt) {
            throw new Error("No active mock test.");
        }

        if (isSubmitting) {
            throw new Error("Test submission is already processing.");
        }

        isSubmitting = true;

        try {
            const supabase = getSupabase();

            const {
                data,
                error
            } = await supabase.rpc(
                "learnova_submit_mock_test",
                {
                    p_attempt_id: activeAttempt.attempt_id,
                    p_time_taken_seconds:
                        Number.isInteger(timeTakenSeconds)
                            ? Math.max(0, timeTakenSeconds)
                            : null
                }
            );

            if (error) throw error;

            if (!data) {
                throw new Error("The server returned no result.");
            }

            clearLocalAttempt();

            return {
                success: true,
                result: data
            };

        } finally {
            isSubmitting = false;
        }
    }

    function getAttempt() {
        return activeAttempt
            ? { ...activeAttempt }
            : getSavedAttempt();
    }

    function getQuestions() {
        return activeQuestions.map(q => ({ ...q }));
    }

    window.LearnovaMockTest = {
        start: start,
        saveAnswer: saveAnswer,
        submit: submit,
        getAttempt: getAttempt,
        getQuestions: getQuestions
    };

})();
