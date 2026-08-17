const QUESTIONS = [

    {
        text: "Se vocês fossem responsáveis pelo sistema da TechSolutions, qual operação usariam para corrigir o endereço de um fornecedor?",
        tag: "SITUAÇÃO 1",
        answers: [
            "🟢 INSERT",
            "🔵 SELECT",
            "🟡 UPDATE",
            "🔴 DELETE"
        ],
        correct: 2
    },

    {
        text: "A TechSolutions contratou um novo fornecedor chamado GlobalTech. Qual operação deve ser usada?",
        tag: "SITUAÇÃO 2",
        answers: [
            "🟢 INSERT",
            "🔵 SELECT",
            "🟡 UPDATE",
            "🔴 DELETE"
        ],
        correct: 0
    },

    {
        text: "O gerente quer descobrir todas as vendas feitas pelo cliente 101. Qual operação deve ser usada?",
        tag: "SITUAÇÃO 3",
        answers: [
            "🟢 INSERT",
            "🔵 SELECT",
            "🟡 UPDATE",
            "🔴 DELETE"
        ],
        correct: 1
    },

    {
        text: "O endereço do fornecedor 201 está errado e precisa ser corrigido. Qual operação deve ser usada?",
        tag: "SITUAÇÃO 4",
        answers: [
            "🟢 INSERT",
            "🔵 SELECT",
            "🟡 UPDATE",
            "🔴 DELETE"
        ],
        correct: 2
    },

    {
        text: "A venda 303 foi cancelada e precisa ser removida da tabela. Qual operação deve ser usada?",
        tag: "SITUAÇÃO 5",
        answers: [
            "🟢 INSERT",
            "🔵 SELECT",
            "🟡 UPDATE",
            "🔴 DELETE"
        ],
        correct: 3
    },

    {
        text: "Um novo cliente precisa ser cadastrado no sistema. Qual operação representa essa ação?",
        tag: "BÔNUS",
        answers: [
            "🟢 INSERT",
            "🔵 SELECT",
            "🟡 UPDATE",
            "🔴 DELETE"
        ],
        correct: 0
    }

];


let player = {
    name: "",
    room: "",
    score: 0,
    correct: 0,
    id: null
};


let current = 0;
let answered = false;
let soundOn = true;


/* =========================
   TROCAR DE TELA
========================= */

function showScreen(id) {

    document
        .querySelectorAll(".screen")
        .forEach(screen => {
            screen.classList.remove("active");
        });

    const screen =
        document.getElementById(id);

    if (screen) {
        screen.classList.add("active");
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


/* =========================
   GERAR ID
========================= */

function randomId() {

    if (
        window.crypto &&
        crypto.randomUUID
    ) {
        return crypto.randomUUID();
    }

    return (
        Date.now().toString(36) +
        Math.random()
            .toString(36)
            .substring(2)
    );

}


/* =========================
   LIMPAR NOME
========================= */

function cleanName(name) {

    return name
        .trim()
        .replace(/[.#$[\]/]/g, "")
        .slice(0, 18);

}


/* =========================
   COMEÇAR QUIZ
========================= */

function startQuiz() {

    current = 0;

    player.score = 0;
    player.correct = 0;

    document.getElementById(
        "score"
    ).textContent = "0";

    renderQuestion();

    showScreen("quizScreen");

}


/* =========================
   MOSTRAR PERGUNTA
========================= */

function renderQuestion() {

    const q =
        QUESTIONS[current];

    answered = false;

    document.getElementById(
        "questionCounter"
    ).textContent =
        `Pergunta ${current + 1}/${QUESTIONS.length}`;

    document.getElementById(
        "questionTag"
    ).textContent =
        q.tag;

    document.getElementById(
        "questionText"
    ).textContent =
        q.text;

    document.getElementById(
        "progressBar"
    ).style.width =
        `${(current / QUESTIONS.length) * 100}%`;

    document.getElementById(
        "feedback"
    ).textContent = "";

    document.getElementById(
        "nextBtn"
    ).classList.add("hidden");

    const box =
        document.getElementById("answers");

    box.innerHTML = "";

    q.answers.forEach(
        (answer, index) => {

            const button =
                document.createElement("button");

            button.className =
                "answer";

            button.textContent =
                answer;

            button.onclick =
                () =>
                    chooseAnswer(
                        index,
                        button
                    );

            box.appendChild(button);

        }
    );

}


/* =========================
   ESCOLHER RESPOSTA
========================= */

async function chooseAnswer(
    index,
    button
) {

    if (answered)
        return;

    answered = true;

    const q =
        QUESTIONS[current];

    const buttons =
        [
            ...document.querySelectorAll(
                ".answer"
            )
        ];

    buttons.forEach(
        b =>
            b.disabled = true
    );


    if (
        index === q.correct
    ) {

        player.score += 100;

        player.correct++;

        button.classList.add(
            "correct"
        );

        document.getElementById(
            "feedback"
        ).textContent =
            "⚡ ACERTOU! +100 pontos";

        beep(
            660,
            .12
        );

    }

    else {

        button.classList.add(
            "wrong"
        );

        buttons[
            q.correct
        ].classList.add(
            "correct"
        );

        document.getElementById(
            "feedback"
        ).textContent =
            "💥 Quase! A resposta correta está destacada.";

        beep(
            180,
            .16
        );

    }


    document.getElementById(
        "score"
    ).textContent =
        player.score;


    document.getElementById(
        "nextBtn"
    ).classList.remove(
        "hidden"
    );


    await savePlayer();

}


/* =========================
   CREATE / UPDATE
========================= */

async function savePlayer(
    final = false
) {

    if (!player.id)
        return;

    try {

        const dados = {

            id:
                player.id,

            nome:
                player.name,

            sala:
                player.room,

            pontos:
                player.score,

            acertos:
                player.correct,

            total:
                QUESTIONS.length,

            finalizado:
                final

        };


        const { error } =
            await supabaseClient
                .from("ranking")
                .upsert(
                    dados,
                    {
                        onConflict: "id"
                    }
                );


        if (error)
            throw error;


        console.log(
            "Jogador salvo com sucesso:",
            dados
        );

    }

    catch (error) {

        console.error(
            "Erro ao salvar jogador:",
            error
        );

    }

}


/* =========================
   FINALIZAR
========================= */

async function finishQuiz() {

    await savePlayer(true);

    document.getElementById(
        "progressBar"
    ).style.width =
        "100%";


    document.getElementById(
        "finalScore"
    ).textContent =
        player.score;


    document.getElementById(
        "resultText"
    ).textContent =
        `${player.correct} de ${QUESTIONS.length} respostas corretas.`;


    document.getElementById(
        "resultTitle"
    ).textContent =

        player.score >= 500

            ? "Você é uma heroína do SQL! 🦸"

            : player.score >= 300

            ? "Mandou muito bem! ⚡"

            : "Boa missão! 💜";


    showScreen(
        "resultScreen"
    );

}


/* =========================
   READ
========================= */

async function loadLeaderboard(
    room
) {

    try {

        const { data, error } =
            await supabaseClient
                .from("ranking")
                .select("*")
                .eq(
                    "sala",
                    room
                )
                .order(
                    "pontos",
                    {
                        ascending: false
                    }
                );


        if (error)
            throw error;


        return data || [];

    }

    catch (error) {

        console.error(
            "Erro ao carregar ranking:",
            error
        );

        return [];

    }

}


/* =========================
   MOSTRAR RANKING
========================= */

function renderLeaderboard(
    list
) {

    const box =
        document.getElementById(
            "leaderboardRows"
        );

    box.innerHTML = "";


    if (!list.length) {

        box.innerHTML = `

            <div class="leader-row">

                <span>—</span>

                <span>
                    Ninguém respondeu ainda.
                </span>

                <span>0</span>

                <span>0</span>

            </div>

        `;

        return;

    }


    list.forEach(
        (playerData, index) => {

            const row =
                document.createElement(
                    "div"
                );


            row.className =
                "leader-row";


            const medal =

                index === 0
                    ? "🥇"

                    : index === 1
                    ? "🥈"

                    : index === 2
                    ? "🥉"

                    : `${index + 1}`;


            row.innerHTML = `

                <span>
                    ${medal}
                </span>

                <span>
                    ${escapeHtml(
                        playerData.nome ||
                        "Jogador"
                    )}
                </span>

                <span>
                    ${playerData.pontos || 0}
                </span>

                <span>
                    ${playerData.acertos || 0}/${playerData.total || QUESTIONS.length}
                </span>

            `;


            box.appendChild(
                row
            );

        }
    );

}


/* =========================
   PROTEGER HTML
========================= */

function escapeHtml(
    text
) {

    return String(text)
        .replace(
            /[&<>"']/g,
            character => ({

                "&":
                    "&amp;",

                "<":
                    "&lt;",

                ">":
                    "&gt;",

                '"':
                    "&quot;",

                "'":
                    "&#039;"

            }[character])
        );

}


/* =========================
   SOM
========================= */

function beep(
    frequency,
    duration
) {

    if (!soundOn)
        return;

    try {

        const AudioContext =
            window.AudioContext ||
            window.webkitAudioContext;


        const context =
            new AudioContext();


        const oscillator =
            context.createOscillator();


        const gain =
            context.createGain();


        oscillator.frequency.value =
            frequency;


        oscillator.connect(
            gain
        );


        gain.connect(
            context.destination
        );


        gain.gain.value =
            .06;


        oscillator.start();


        oscillator.stop(
            context.currentTime +
            duration
        );

    }

    catch (error) {}

}


/* =========================
   BOTÃO ALUNO
========================= */

document.getElementById(
    "studentBtn"
).onclick = () => {

    showScreen(
        "joinScreen"
    );

};


/* =========================
   BOTÃO PROFESSOR
========================= */

document.getElementById(
    "hostBtn"
).onclick = () => {

    showScreen(
        "hostLoginScreen"
    );

};


/* =========================
   BOTÕES VOLTAR
========================= */

document
    .querySelectorAll(".back")
    .forEach(
        button => {

            button.onclick = () => {

                showScreen(
                    button.dataset.back
                );

            };

        }
    );


/* =========================
   ENTRAR NA SALA
========================= */

document.getElementById(
    "joinBtn"
).onclick =
    async () => {

        const name =
            cleanName(
                document.getElementById(
                    "playerName"
                ).value
            );


        const room =
            document.getElementById(
                "roomCode"
            )
            .value
            .trim()
            .toUpperCase()
            .replace(
                /[^A-Z0-9_-]/g,
                ""
            )
            .slice(
                0,
                8
            );


        const error =
            document.getElementById(
                "joinError"
            );


        error.textContent = "";


        if (
            name.length < 2
        ) {

            error.textContent =
                "Digite um nome ou apelido.";

            return;

        }


        if (
            room.length < 3
        ) {

            error.textContent =
                "Digite o código da sala.";

            return;

        }


        player = {

            name:
                name,

            room:
                room,

            score:
                0,

            correct:
                0,

            id:
                randomId()

        };


        startQuiz();

        await savePlayer();

    };


/* =========================
   PRÓXIMA PERGUNTA
========================= */

document.getElementById(
    "nextBtn"
).onclick = () => {

    if (
        current <
        QUESTIONS.length - 1
    ) {

        current++;

        renderQuestion();

    }

    else {

        finishQuiz();

    }

};


/* =========================
   JOGAR NOVAMENTE
========================= */

document.getElementById(
    "playAgainBtn"
).onclick = () => {

    player.id =
        randomId();

    startQuiz();

    savePlayer();

};


/* =========================
   VER RANKING
========================= */

document.getElementById(
    "seeRankingBtn"
).onclick =
    async () => {

        const list =
            await loadLeaderboard(
                player.room
            );


        const position =
            list.findIndex(
                p =>
                    p.id ===
                    player.id
            );


        document.getElementById(
            "rankMessage"
        ).textContent =

            position >= 0

                ? `Você está em ${position + 1}º lugar! 🏆`

                : "";


        document.getElementById(
            "hostRoomCode"
        ).textContent =
            player.room;


        renderLeaderboard(
            list
        );


        showScreen(
            "hostScreen"
        );

    };


/* =========================
   LOGIN PROFESSOR
========================= */

document.getElementById(
    "hostLoginBtn"
).onclick =
    async () => {

        const pin =
            document.getElementById(
                "hostPin"
            ).value;


        const expected =
            "1234";


        const error =
            document.getElementById(
                "hostError"
            );


        error.textContent = "";


        if (
            pin !== expected
        ) {

            error.textContent =
                "PIN incorreto.";

            return;

        }


        const room =
            (
                document.getElementById(
                    "roomCode"
                ).value ||
                "CRUD2026"
            )
            .trim()
            .toUpperCase();


        document.getElementById(
            "hostRoomCode"
        ).textContent =
            room;


        showScreen(
            "hostScreen"
        );


        await updateRanking(
            room
        );

    };


/* =========================
   ATUALIZAR RANKING
========================= */

async function updateRanking(
    room
) {

    const list =
        await loadLeaderboard(
            room
        );

    renderLeaderboard(
        list
    );

}


document.getElementById(
    "refreshRankingBtn"
).onclick =
    async () => {

        const room =
            document.getElementById(
                "hostRoomCode"
            ).textContent;


        await updateRanking(
            room
        );

    };


/* =========================
   DELETE
========================= */

document.getElementById(
    "clearRankingBtn"
).onclick =
    async () => {

        const room =
            document.getElementById(
                "hostRoomCode"
            ).textContent;


        const confirmed =
            confirm(
                "Tem certeza que deseja zerar o ranking desta sala?"
            );


        if (!confirmed)
            return;


        try {

            const { error } =
                await supabaseClient
                    .from("ranking")
                    .delete()
                    .eq(
                        "sala",
                        room
                    );


            if (error)
                throw error;


            await updateRanking(
                room
            );


            alert(
                "Ranking limpo com sucesso! 🗑️"
            );

        }

        catch (error) {

            console.error(
                error
            );

            alert(
                "Erro ao limpar o ranking: " +
                error.message
            );

        }

    };


/* =========================
   SOM
========================= */

document.getElementById(
    "soundBtn"
).onclick = () => {

    soundOn =
        !soundOn;


    document.getElementById(
        "soundBtn"
    ).textContent =
        soundOn
            ? "🔊"
            : "🔇";

};


/* =========================
   CÓDIGO DA SALA
========================= */

document.getElementById(
    "roomCode"
).addEventListener(
    "input",
    event => {

        event.target.value =
            event.target.value
                .toUpperCase()
                .replace(
                    /[^A-Z0-9_-]/g,
                    ""
                )
                .slice(
                    0,
                    8
                );

    }
);