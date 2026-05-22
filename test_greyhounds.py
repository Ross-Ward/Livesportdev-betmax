from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time

driver = webdriver.Chrome()

try:
    # Navigate to homepage
    driver.get('http://localhost:3000')
    time.sleep(3)
    driver.save_screenshot('homepage.png')
    print("✓ Homepage loaded")
    
    # Click Greyhounds card
    greyhound_link = driver.find_element(By.XPATH, "//a[@href='/sports/greyhounds']")
    greyhound_link.click()
    time.sleep(2)
    driver.save_screenshot('greyhounds_page.png')
    print("✓ Greyhounds page loaded")
    
    # Click Greyhounds in sidebar
    greyhound_btn = WebDriverWait(driver, 10).until(
        EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Greyhounds')]"))
    )
    greyhound_btn.click()
    time.sleep(1)
    print("✓ Greyhounds sidebar clicked")
    
    # Click Today's Racecards
    racecard_btn = WebDriverWait(driver, 10).until(
        EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Racecards')]"))
    )
    racecard_btn.click()
    time.sleep(5)
    driver.save_screenshot('racecards_loaded.png')
    print("✓ Racecards loaded")
    
    print("\n✅ All screenshots saved successfully!")
    print("   - homepage.png")
    print("   - greyhounds_page.png") 
    print("   - racecards_loaded.png")
    
finally:
    driver.quit()
