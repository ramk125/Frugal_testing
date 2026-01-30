
import time
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service as ChromeService
from selenium.webdriver.chrome.options import Options

CHROME_DRIVER_PATH = None

HERE = Path(__file__).resolve().parent
INDEX_FILE = HERE / "index.html"
if not INDEX_FILE.exists():
    raise SystemExit(f"index.html not found in {HERE}")

file_url = INDEX_FILE.as_uri()

chrome_options = Options()
chrome_options.add_argument("--window-size=1200,900")
chrome_options.add_argument("--disable-gpu")
chrome_options.add_argument("--no-sandbox")

service = ChromeService(CHROME_DRIVER_PATH) if CHROME_DRIVER_PATH else ChromeService()
driver = webdriver.Chrome(service=service, options=chrome_options)

try:
    driver.get(file_url)
    time.sleep(1.0)

    num_input = driver.find_element(By.ID, "numQuestions")
    num_input.clear()
    num_input.send_keys("3")

    start_btn = driver.find_element(By.ID, "startBtn")
    start_btn.click()

    time.sleep(1.0)

    while True:
        current_index = driver.execute_script("return window.currentQuestionIndex")
        filtered = driver.execute_script("return window.filteredQuestions")
        if filtered is None:
            break

        total = len(filtered)
        if current_index is None:
            break

        correct_idx = filtered[current_index]["answer"]

        options = driver.find_elements(By.CSS_SELECTOR, "#optionsList li")
        if not options:
            time.sleep(0.5)
            options = driver.find_elements(By.CSS_SELECTOR, "#optionsList li")

        target = None
        for opt in options:
            if opt.get_attribute("data-index") == str(correct_idx):
                target = opt
                break
        if target:
            target.click()
        else:
            options[0].click()

        submit = driver.find_element(By.ID, "submitBtn")
        submit.click()

        time.sleep(0.6)

        results_visible = driver.execute_script("return document.getElementById('results').classList.contains('hidden') === false")
        if results_visible:
            break

    time.sleep(1.0)

    score_el = driver.find_element(By.ID, "score")
    pie = driver.find_element(By.ID, "pieChart")
    bar = driver.find_element(By.ID, "barChart")

    print("Selenium test completed.")
    print("Score:", score_el.text)
    print("Pie chart element found:", bool(pie))
    print("Bar chart element found:", bool(bar))

finally:
    time.sleep(1.0)
    driver.quit()