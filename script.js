// ===================================
// メニュー切り替え
// ===================================

const menuButtons = document.querySelectorAll(".menu-button");
const pages = document.querySelectorAll(".page");

menuButtons.forEach(function(button) {
    button.addEventListener("click", function() {

        const pageName = button.dataset.page;

        // すべてのメニューから選択状態を外す
        menuButtons.forEach(function(item) {
            item.classList.remove("active");
        });

        // 押したメニューを選択状態にする
        button.classList.add("active");

        // すべての画面を一度隠す
        pages.forEach(function(page) {
            page.hidden = true;
        });

        // 選択した画面を表示する
        document.getElementById(pageName).hidden = false;
    });
});


// ===================================
// 共通処理
// ===================================

// 数値を円表示にする
function formatYen(number) {
    return Math.round(number).toLocaleString("ja-JP") + "円";
}

// 入力値が0以上の整数か確認する
function isValidYen(value) {
    return value !== "" &&
        Number.isFinite(Number(value)) &&
        Number.isInteger(Number(value)) &&
        Number(value) >= 0;
}


// ===================================
// 通常の電卓
// ===================================

const calcDisplay = document.getElementById("calc-display");
const calcButtons = document.querySelectorAll(".calc-button");

let currentInput = "0";
let storedValue = null;
let pendingOperator = null;
let resetNext = false;

// 画面を更新する
function updateCalcDisplay() {
    calcDisplay.textContent = currentInput;
}

// 電卓を初期状態に戻す
function clearCalculator() {
    currentInput = "0";
    storedValue = null;
    pendingOperator = null;
    resetNext = false;
    updateCalcDisplay();
}

// 数字を入力する
function inputNumber(number) {

    if (resetNext) {
        currentInput = number;
        resetNext = false;

    } else if (currentInput === "0") {
        currentInput = number;

    } else if (currentInput === "-0") {
        currentInput = "-" + number;

    } else if (currentInput.length < 15) {
        currentInput += number;
    }

    updateCalcDisplay();
}

// 小数点を入力する
function inputDecimal() {

    if (resetNext) {
        currentInput = "0";
        resetNext = false;
    }

    if (!currentInput.includes(".")) {
        currentInput += ".";
    }

    updateCalcDisplay();
}

// 四則演算を行う
function calculate(first, second, operator) {

    switch (operator) {

        case "+":
            return first + second;

        case "−":
            return first - second;

        case "×":
            return first * second;

        case "÷":
            if (second === 0) {
                return null;
            }
            return first / second;

        default:
            return second;
    }
}

// 計算結果を処理する
function finishCalculation() {

    if (pendingOperator === null || storedValue === null) {
        return;
    }

    const secondValue = Number(currentInput);

    const result = calculate(
        storedValue,
        secondValue,
        pendingOperator
    );

    if (result === null || !Number.isFinite(result)) {
        currentInput = "エラー";
        storedValue = null;
        pendingOperator = null;
        resetNext = true;
        updateCalcDisplay();
        return;
    }

    currentInput = String(Number(result.toPrecision(12)));

    storedValue = null;
    pendingOperator = null;
    resetNext = true;

    updateCalcDisplay();
}

// ボタンを押したときの処理
calcButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const action = button.dataset.action;
        const value = button.dataset.value;

        if (action === "clear") {
            clearCalculator();
        }

        else if (action === "number") {

            // エラー表示中は新しい入力で再開する
            if (currentInput === "エラー") {
                clearCalculator();
            }

            inputNumber(value);
        }

        else if (action === "decimal") {

            if (currentInput === "エラー") {
                clearCalculator();
            }

            inputDecimal();
        }

        else if (action === "delete") {

            if (currentInput === "エラー" || resetNext) {
                clearCalculator();
            } else {
                currentInput = currentInput.slice(0, -1);

                if (
                    currentInput === "" ||
                    currentInput === "-"
                ) {
                    currentInput = "0";
                }

                updateCalcDisplay();
            }
        }

        else if (action === "operator") {

            if (currentInput === "エラー") {
                return;
            }

            // パーセント計算
            if (value === "%") {
                currentInput = String(
                    Number(currentInput) / 100
                );

                resetNext = true;
                updateCalcDisplay();
                return;
            }

            if (pendingOperator !== null && !resetNext) {
                finishCalculation();

                if (currentInput === "エラー") {
                    return;
                }
            }

            storedValue = Number(currentInput);
            pendingOperator = value;
            resetNext = true;
        }

        else if (action === "equals") {
            finishCalculation();
        }

    });

});


// ===================================
// 割引計算
// ===================================

const discountPrice = document.getElementById("discount-price");
const discountRate = document.getElementById("discount-rate");
const discountButton = document.getElementById("discount-calculate");

discountButton.addEventListener("click", function() {

    const price = Number(discountPrice.value);
    const rate = Number(discountRate.value);

    const error = document.getElementById("discount-error");
    const result = document.getElementById("discount-result");

    error.textContent = "";
    result.hidden = true;

    // 入力チェック
    if (!isValidYen(discountPrice.value)) {
        error.textContent = "元の価格は0以上の整数で入力してください。";
        return;
    }

    if (
        discountRate.value === "" ||
        !Number.isFinite(rate) ||
        rate < 0 ||
        rate > 100
    ) {
        error.textContent = "割引率は0～100の範囲で入力してください。";
        return;
    }

    // 割引後の価格を計算する
    const finalPrice = Math.round(
        price * (1 - rate / 100)
    );

    // 割引額を計算する
    const savedMoney = price - finalPrice;

    document.getElementById("discount-final").textContent =
        formatYen(finalPrice);

    document.getElementById("discount-saved").textContent =
        formatYen(savedMoney);

    result.hidden = false;
});


// ===================================
// 割り勘計算
// ===================================

const splitTotal = document.getElementById("split-total");
const splitPeople = document.getElementById("split-people");
const splitButton = document.getElementById("split-calculate");

splitButton.addEventListener("click", function() {

    const total = Number(splitTotal.value);
    const people = Number(splitPeople.value);

    const error = document.getElementById("split-error");
    const result = document.getElementById("split-result");

    error.textContent = "";
    result.hidden = true;

    // 入力チェック
    if (!isValidYen(splitTotal.value)) {
        error.textContent = "合計金額は0以上の整数で入力してください。";
        return;
    }

    if (
        splitPeople.value === "" ||
        !Number.isInteger(people) ||
        people < 1
    ) {
        error.textContent = "人数は1以上の整数で入力してください。";
        return;
    }

    // 1人あたりの金額を切り上げる
    const perPerson = Math.ceil(total / people);

    document.getElementById("split-final").textContent =
        formatYen(perPerson);

    document.getElementById("split-total-display").textContent =
        formatYen(total);

    // 端数があるか確認する
    const note = document.getElementById("split-note");

    if (perPerson * people > total) {
        note.textContent =
            "※1円単位で切り上げています。実際の合計金額は元の金額を超える場合があります。";
    } else {
        note.textContent = "端数の調整はありません。";
    }

    result.hidden = false;
});


// ===================================
// 消費税計算
// ===================================

const taxMode = document.getElementById("tax-mode");
const taxRate = document.getElementById("tax-rate");
const taxPrice = document.getElementById("tax-price");
const taxButton = document.getElementById("tax-calculate");

// 計算方法に合わせて入力欄の表示を変更する
function updateTaxMode() {

    const isExclusive = taxMode.value === "exclusive";

    document.getElementById("tax-price-label").textContent =
        isExclusive ? "税抜価格（円）" : "税込価格（円）";

    document.getElementById("tax-result-label").textContent =
        isExclusive ? "税込価格" : "税抜価格";

    document.getElementById("tax-base-label").textContent =
        isExclusive ? "税抜価格" : "税抜価格";
}

// 計算方法が変更されたとき
taxMode.addEventListener("change", function() {
    updateTaxMode();

    document.getElementById("tax-result").hidden = true;
    document.getElementById("tax-error").textContent = "";
});

// 消費税を計算する
taxButton.addEventListener("click", function() {

    const price = Number(taxPrice.value);
    const rate = Number(taxRate.value);

    const error = document.getElementById("tax-error");
    const result = document.getElementById("tax-result");

    error.textContent = "";
    result.hidden = true;

    // 入力チェック
    if (!isValidYen(taxPrice.value)) {
        error.textContent = "価格は0以上の整数で入力してください。";
        return;
    }

    let basePrice;
    let taxAmount;
    let finalPrice;

    if (taxMode.value === "exclusive") {

        // 税抜価格から計算
        basePrice = price;

        taxAmount = Math.floor(basePrice * rate);

        finalPrice = basePrice + taxAmount;

    } else {

        // 税込価格から計算
        finalPrice = price;

        basePrice = Math.floor(
            finalPrice / (1 + rate)
        );

        taxAmount = finalPrice - basePrice;
    }

    document.getElementById("tax-final").textContent =
        formatYen(
            taxMode.value === "exclusive"
                ? finalPrice
                : basePrice
        );

    document.getElementById("tax-amount").textContent =
        formatYen(taxAmount);

    document.getElementById("tax-base").textContent =
        formatYen(basePrice);

    result.hidden = false;
});

// 最初の表示を設定する
updateTaxMode();