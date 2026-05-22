from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time

driver = webdriver.Chrome()

try:
    print("🚀 Starting greyhound verification...")
    
    # Go directly to greyhounds
    driver.get('http://localhost:3000/sports/greyhounds')
    time.sleep(4)
    print("✓ Page loaded")
    
    # Click Greyhounds button in sidebar
    try:
        greyhound_btn = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.XPATH, "//span[text()='Greyhounds']/parent::button"))
        )
        greyhound_btn.click()
        time.sleep(2)
        print("✓ Greyhounds expanded")
    except:
        print("⚠ Greyhounds already expanded or button not found")
    
    # Look for any button with "Racecard" in it
    try:
        racecard_btns = driver.find_elements(By.XPATH, "//*[contains(text(), 'Racecard')]")
        if racecard_btns:
            print(f"✓ Found {len(racecard_btns)} racecard buttons")
            racecard_btns[0].click()
            time.sleep(6)
            print("✓ Clicked racecard button")
        else:
            print("⚠ No racecard button found, checking page content...")
    except Exception as e:
        print(f"⚠ Error clicking racecard: {e}")
    
    # Take screenshot
    driver.save_screenshot('final_greyhounds.png')
    print("✓ Screenshot saved: final_greyhounds.png")
    
    # Check for race data
    try:
        # Look for any race cards
        cards = driver.find_elements(By.CSS_SELECTOR, "[class*='Card']")
        print(f"✓ Found {len(cards)} cards on page")
        
        # Look for dog names
        dogs = driver.find_elements(By.XPATH, "//*[contains(text(), 'Swift Runner') or contains(text(), 'Lightning Bolt')]")
        if dogs:
            print(f"✅ SUCCESS! Found {len(dogs)} dog names - DATA IS DISPLAYING!")
        else:
            print("⚠ No dog names found yet")
            
    except Exception as e:
        print(f"⚠ Error checking content: {e}")
    
    print("\n📸 Check final_greyhounds.png to see the result")
    
finally:
    time.sleep(2)
    driver.quit()
