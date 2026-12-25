// ==========================================
// FITTRACK - FITNESS TRACKER
// JavaScript
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // 1. SELECT ELEMENTS
    // ======================================

    const navLinks = document.querySelectorAll(".nav-link");
    const pages = document.querySelectorAll(".page");

    const totalWorkouts = document.getElementById("totalWorkouts");
    const totalMinutes = document.getElementById("totalMinutes");
    const totalCalories = document.getElementById("totalCalories");

    const startWorkout = document.getElementById("startWorkout");
    const quickWorkout = document.getElementById("quickWorkout");
    const quickCalories = document.getElementById("quickCalories");

    const workoutForm = document.getElementById("workoutForm");
    const workoutName = document.getElementById("workoutName");
    const workoutDuration = document.getElementById("workoutDuration");
    const workoutCalories = document.getElementById("workoutCalories");

    const workoutHistory = document.getElementById("workoutHistory");
    const recentWorkouts = document.getElementById("recentWorkouts");

    const calorieForm = document.getElementById("calorieForm");
    const foodName = document.getElementById("foodName");
    const foodQuantity = document.getElementById("foodQuantity");
    const foodHistory = document.getElementById("foodHistory");
    const dailyCalories = document.getElementById("dailyCalories");

    const chartFilter = document.getElementById("chartFilter");

    let weeklyChart = null;
    let progressChart = null;


    // ======================================
    // 2. LOCAL STORAGE
    // ======================================

    function loadData(key) {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch (error) {
            return [];
        }
    }

    let workouts = loadData("fittrackWorkouts");
    let foods = loadData("fittrackFoods");

    function saveData() {
        localStorage.setItem(
            "fittrackWorkouts",
            JSON.stringify(workouts)
        );

        localStorage.setItem(
            "fittrackFoods",
            JSON.stringify(foods)
        );
    }


    // ======================================
    // 3. PAGE NAVIGATION
    // ======================================

    function showPage(pageName) {

        pages.forEach(page => {
            page.classList.remove("active");
        });

        navLinks.forEach(link => {
            link.classList.remove("active");
        });

        const selectedPage =
            document.getElementById(pageName);

        if (!selectedPage) return;

        selectedPage.classList.add("active");

        navLinks.forEach(link => {
            if (link.dataset.page === pageName) {
                link.classList.add("active");
            }
        });

        if (pageName === "home") {
            updateDashboard();
        }

        if (pageName === "progress") {
            updateProgressChart();
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    navLinks.forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            showPage(link.dataset.page);
        });
    });

    startWorkout?.addEventListener("click", () => {
        showPage("workout");
    });

    quickWorkout?.addEventListener("click", () => {
        showPage("workout");
    });

    quickCalories?.addEventListener("click", () => {
        showPage("calories");
    });


    // ======================================
    // 4. HELPER FUNCTIONS
    // ======================================

    function getToday() {

        const date = new Date();

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function getDateKey(date) {

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function formatDate(date) {

        return new Date(
            date + "T00:00:00"
        ).toLocaleDateString("en-IN", {

            day: "numeric",
            month: "short",
            year: "numeric"

        });
    }

    function escapeHTML(value) {

        const div = document.createElement("div");

        div.textContent = String(value);

        return div.innerHTML;
    }

    function generateId() {

        return Date.now().toString() +
            Math.random().toString(36).slice(2);
    }

    function setText(element, value) {

        if (element) {
            element.textContent = value;
        }
    }


    // ======================================
    // 5. ADD WORKOUT
    // ======================================

    workoutForm?.addEventListener(
        "submit",
        event => {

            event.preventDefault();

            const name = workoutName.value.trim();

            const duration =
                Number(workoutDuration.value);

            const calories =
                Number(workoutCalories.value);

            if (
                !name ||
                !Number.isFinite(duration) ||
                duration <= 0 ||
                !Number.isFinite(calories) ||
                calories < 0
            ) {
                alert(
                    "Please enter valid workout details."
                );

                return;
            }

            const workout = {

                id: generateId(),
                name: name,
                duration: duration,
                calories: calories,
                date: getToday()

            };

            workouts.push(workout);

            saveData();

            workoutForm.reset();

            renderWorkouts();
            updateDashboard();
            updateProgressChart();

        }
    );


    // ======================================
    // 6. WORKOUT HISTORY
    // ======================================

    function renderWorkouts() {

        if (!workoutHistory) return;

        workoutHistory.innerHTML = "";

        if (workouts.length === 0) {

            workoutHistory.innerHTML = `
                <p class="empty-message">
                    No workouts yet. Start your first workout!
                </p>
            `;

            return;
        }

        [...workouts].reverse().forEach(workout => {

            const item = document.createElement("div");

            item.className =
                "history-item workout-item";

            item.innerHTML = `

                <div class="history-info">

                    <h3>
                        ${escapeHTML(workout.name)}
                    </h3>

                    <p>
                        ${workout.duration} min
                        · ${workout.calories} kcal
                    </p>

                    <span>
                        ${formatDate(workout.date)}
                    </span>

                </div>

                <button
                    type="button"
                    class="delete-btn delete-button"
                    aria-label="Delete workout"
                >
                    Delete
                </button>

            `;

            item.querySelector("button")
                .addEventListener("click", () => {

                    deleteWorkout(workout.id);

                });

            workoutHistory.appendChild(item);

        });
    }

    function deleteWorkout(id) {

        workouts = workouts.filter(
            workout => workout.id !== id
        );

        saveData();

        renderWorkouts();
        updateDashboard();
        updateProgressChart();
    }


    // ======================================
    // 7. FOOD CALORIE DATABASE
    // ======================================

    const foodDatabase = {

        apple: 95,
        banana: 105,
        rice: 130,
        roti: 100,
        bread: 80,
        milk: 150,
        egg: 78,
        paneer: 265,
        dal: 160

    };

    // Approximate calories per listed serving.
    // Actual calories depend on serving size.

    calorieForm?.addEventListener(
        "submit",
        event => {

            event.preventDefault();

            const name = foodName.value;

            const quantity =
                Number(foodQuantity.value);

            if (
                !(name in foodDatabase) ||
                !Number.isInteger(quantity) ||
                quantity < 1
            ) {

                alert(
                    "Please select food and enter a valid quantity."
                );

                return;
            }

            const calories =
                foodDatabase[name] * quantity;

            const food = {

                id: generateId(),

                name: name,

                quantity: quantity,

                calories: calories,

                date: getToday()

            };

            foods.push(food);

            saveData();

            calorieForm.reset();

            renderFoods();
            updateDashboard();

        }
    );


    // ======================================
    // 8. FOOD HISTORY
    // ======================================

    function renderFoods() {

        if (!foodHistory) return;

        foodHistory.innerHTML = "";

        const todayFoods = foods.filter(
            food => food.date === getToday()
        );

        if (todayFoods.length === 0) {

            foodHistory.innerHTML = `
                <p class="empty-message">
                    No food added today.
                </p>
            `;

            return;
        }

        [...todayFoods].reverse().forEach(food => {

            const item = document.createElement("div");

            item.className =
                "history-item food-item";

            const displayName =
                food.name.charAt(0).toUpperCase() +
                food.name.slice(1);

            item.innerHTML = `

                <div class="history-info">

                    <h3>
                        ${escapeHTML(displayName)}
                    </h3>

                    <p>
                        Quantity: ${food.quantity}
                    </p>

                    <span>
                        ${food.calories} kcal
                    </span>

                </div>

                <button
                    type="button"
                    class="delete-btn delete-button"
                    aria-label="Delete food"
                >
                    Delete
                </button>

            `;

            item.querySelector("button")
                .addEventListener("click", () => {

                    deleteFood(food.id);

                });

            foodHistory.appendChild(item);

        });
    }

    function deleteFood(id) {

        foods = foods.filter(
            food => food.id !== id
        );

        saveData();

        renderFoods();
        updateDashboard();
    }


    // ======================================
    // 9. DASHBOARD STATISTICS
    // ======================================

    function updateDashboard() {

        const workoutCount = workouts.length;

        const minutes = workouts.reduce(
            (total, workout) =>
                total + workout.duration,
            0
        );

        const calories = workouts.reduce(
            (total, workout) =>
                total + workout.calories,
            0
        );

        setText(
            totalWorkouts,
            workoutCount
        );

        setText(
            totalMinutes,
            minutes
        );

        setText(
            totalCalories,
            calories
        );

        const todayCalories = foods
            .filter(
                food => food.date === getToday()
            )
            .reduce(
                (total, food) =>
                    total + food.calories,
                0
            );

        setText(
            dailyCalories,
            `${todayCalories} kcal`);

        renderRecentWorkouts();

        updateWeeklyChart();
    }


    // ======================================
    // 10. RECENT WORKOUTS
    // ======================================

    function renderRecentWorkouts() {

        if (!recentWorkouts) return;

        recentWorkouts.innerHTML = "";

        if (workouts.length === 0) {

            recentWorkouts.innerHTML = `
                <p class="empty-message">
                    Your fitness journey starts here.
                </p>
            `;

            return;
        }

        [...workouts]
            .reverse()
            .slice(0, 3)
            .forEach(workout => {

                const item =
                    document.createElement("div");

                item.className =
                    "history-item workout-item";

                item.innerHTML = `

                    <div class="history-info">

                        <h3>
                            ${escapeHTML(workout.name)}
                        </h3>

                        <p>
                            ${workout.duration} min
                            · ${workout.calories} kcal
                        </p>

                    </div>

                    <span>
                        ${formatDate(workout.date)}
                    </span>

                `;

                recentWorkouts.appendChild(item);

            });
    }


    // ======================================
    // 11. CHART THEME
    // ======================================

    const chartColors = {

        primary: "#D9F542",

        secondary: "#EAF5B5",

        text: "#94A3B8",

        grid: "#334155"

    };

    function chartOptions() {

        return {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                }

            },

            scales: {

                x: {

                    ticks: {
                        color: chartColors.text
                    },

                    grid: {
                        display: false
                    }

                },

                y: {

                    beginAtZero: true,

                    ticks: {
                        color: chartColors.text
                    },

                    grid: {
                        color: chartColors.grid
                    }

                }

            }

        };
    }


    // ======================================
    // 12. WEEKLY ACTIVITY CHART
    // ======================================

    function updateWeeklyChart() {

        const canvas =
            document.getElementById("weeklyChart");

        if (!canvas ||
            typeof Chart === "undefined") {

            return;
        }

        const labels = [];

        const values = [];

        for (let i = 6; i >= 0; i--) {

            const date = new Date();

            date.setDate(date.getDate() - i);

            const key = getDateKey(date);

            labels.push(
                date.toLocaleDateString("en-US", {
                    weekday: "short"
                })
            );

            const minutes = workouts

                .filter(
                    workout => workout.date === key
                )

                .reduce(
                    (total, workout) =>
                        total + workout.duration,
                    0
                );

            values.push(minutes);

        }

        if (weeklyChart) {

            weeklyChart.data.labels = labels;

            weeklyChart.data.datasets[0].data =
                values;

            weeklyChart.update();

            return;

        }

        weeklyChart = new Chart(canvas, {

            type: "bar",

            data: {

                labels: labels,

                datasets: [

                    {

                        label: "Workout Minutes",

                        data: values,

                        backgroundColor:
                            chartColors.primary,

                        borderRadius: 8,

                        maxBarThickness: 35

                    }

                ]

            },

            options: chartOptions()

        });
    }


    // ======================================
    // 13. PROGRESS CHART
    // ======================================

    function updateProgressChart() {

        const canvas =
            document.getElementById("progressChart");

        if (!canvas ||
            typeof Chart === "undefined") {

            return;
        }

        const filter =
            chartFilter?.value.toLowerCase() || "weekly";

        let days = 7;

        if (
            filter.includes("month") ||
            filter.includes("30")
        ) {

            days = 30;

        } else if (
            filter.includes("14")
        ) {

            days = 14;

        }

        const labels = [];

        const values = [];

        for (
            let i = days - 1;
            i >= 0;
            i--
        ) {

            const date = new Date();

            date.setDate(date.getDate() - i);

            const key = getDateKey(date);

            labels.push(

                date.toLocaleDateString(
                    "en-IN",
                    {
                        day: "numeric",
                        month: "short"
                    }
                )

            );

            const minutes = workouts

                .filter(
                    workout => workout.date === key
                )

                .reduce(
                    (total, workout) =>
                        total + workout.duration,
                    0
                );

            values.push(minutes);

        }

        if (progressChart) {

            progressChart.data.labels =
                labels;

            progressChart.data.datasets[0].data =
                values;

            progressChart.update();

            return;

        }

        const options = chartOptions();

        options.elements = {

            line: {
                tension: 0.4
            },

            point: {
                radius: 4,
                hoverRadius: 6
            }

        };

        progressChart = new Chart(canvas, {

            type: "line",

            data: {

                labels: labels,

                datasets: [

                    {

                        label: "Workout Minutes",

                        data: values,

                        borderColor:
                            chartColors.primary,

                        backgroundColor:
                            "rgba(217, 245, 66, 0.12)",

                        fill: true,

                        tension: 0.4,

                        pointBackgroundColor:
                            chartColors.primary

                    }

                ]

            },

            options: options

        });
    }

    chartFilter?.addEventListener(
        "change",
        updateProgressChart
    );


    // ======================================
    // 14. INITIALIZE APPLICATION
    // ======================================

    function initializeApp() {

        renderWorkouts();

        renderFoods();

        updateDashboard();

        updateProgressChart();

        console.log(
            "FitTrack initialized successfully!"
        );
    }
    initializeApp();
});    