// Add these helper functions at the top of your component, after state declarations
const hasAllWeekOffSelected = (weekOffDays) => {
  if (!weekOffDays || !Array.isArray(weekOffDays)) return false;
  return weekOffDays.some(day => day.value === 5); // 5 = "All"
};

// Update the JSX rendering for Fixed Shifts:
{shiftData.shiftType == "1" && (
  <Row className="mt-3">
    <Col sm="12">
      {fixedData.map((row, idx) => {
        // Check if "All" is selected in Week Off Days
        const isAllSelected = hasAllWeekOffSelected(row.weekOffDays);
        
        return (
          <div key={idx} style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            padding: "12px",
            border: `1px solid ${themeStore.theme === "light" ? "rgba(74, 42, 82, 0.1)" : "rgba(255, 255, 255, 0.1)"}`,
            borderRadius: "6px",
            marginBottom: "12px",
            backgroundColor: themeStore.theme === "light" ? "rgba(74, 42, 82, 0.02)" : "rgba(255, 255, 255, 0.02)"
          }}>
            
            {/* First Row: Days, Week Off checkbox, and Week Off Days selector */}
            <div style={{
              display: "flex",
              alignItems: "flex-end",
              gap: "12px",
              flexWrap: "wrap"
            }}>
              <DayButtons 
                row={row} 
                idx={idx} 
                onDayClick={selectDays} 
                onAddField={addFixedDataFields}
                type="fixed"
                theme={themeStore.theme}
              />
              
              {idx !== 0 && (
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  minWidth: "100px",
                  height: "34px",
                  marginBottom: "0"
                }}>
                  <div
                    onClick={() => {
                      const syntheticEvent = {
                        target: {
                          checked: !(row.weekOff === 1 || row.weekOff == "1")
                        }
                      };
                      handleCheckChange(syntheticEvent, idx, "fixed");
                    }}
                    style={{
                      width: "18px",
                      height: "18px",
                      border: `2px solid ${themeStore.theme === "light" ? "#4a2a52" : "#667eea"}`,
                      borderRadius: "3px",
                      backgroundColor: row.weekOff === 1 || row.weekOff == "1" 
                        ? (themeStore.theme === "light" ? "#4a2a52" : "#667eea") 
                        : "transparent",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.2s ease",
                      flexShrink: 0
                    }}
                  >
                    {(row.weekOff === 1 || row.weekOff == "1") && (
                      <span style={{
                        color: "#fff",
                        fontSize: "12px",
                        fontWeight: "bold",
                        lineHeight: "1"
                      }}>
                        ✓
                      </span>
                    )}
                  </div>
                  
                  <label 
                    onClick={() => {
                      const syntheticEvent = {
                        target: {
                          checked: !(row.weekOff === 1 || row.weekOff == "1")
                        }
                      };
                      handleCheckChange(syntheticEvent, idx, "fixed");
                    }}
                    style={{
                      fontSize: "12px",
                      fontWeight: "600",
                      color: themeStore.theme === "light" ? "#111" : "#fff",
                      cursor: "pointer",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      userSelect: "none",
                      whiteSpace: "nowrap"
                    }}
                  >
                    Week Off
                  </label>
                </div>
              )}
              
              {/* WEEK OFF DAYS SELECTOR - Shows when Week Off is checked */}
              {(row.weekOff === 1 || row.weekOff == "1") && idx !== 0 && (
                <div style={{ 
                  display: "flex",
                  alignItems: "flex-end",
                  gap: "10px",
                  flex: 1
                }}>
                  <WeekOffDaysSelector
                    row={row}
                    idx={idx}
                    type="fixed"
                    onChange={handleWeekOffDaysChange}
                    selectIs={selectIs}
                    customStyles={customStyles}
                    theme={themeStore.theme}
                  />
                </div>
              )}
            </div>
            
            {/* ========================================
                SECOND ROW - SHIFT TIMING FIELDS
                HIDDEN when "All" is selected in Week Off Days
                ======================================== */}
            {!isAllSelected && (
              <div style={{
                display: "flex",
                alignItems: "flex-end",
                gap: "12px",
                flexWrap: "wrap",
                marginTop: (row.weekOff === 1 || row.weekOff == "1") && idx !== 0 ? "12px" : "0"
              }}>
                <ShiftTimingField
                  row={row}
                  idx={idx}
                  onChange={handleFixedTimeChange}
                  onChangeAmPm={changeAmPm}
                  theme={themeStore.theme}
                />
                
                <NumberInputField
                  label="Break Duration"
                  value={row.breakDuration}
                  onChange={(e) => handleBreakDuration(e, idx)}
                  placeholder="60"
                  unit="mins"
                  onIncrease={() => handleIncrement(idx, "breakDuration", "fixed", 480, 15)}
                  onDecrease={() => handleDecrement(idx, "breakDuration", "fixed", 0, 15)}
                  max={480}
                  min={0}
                  step={15}
                  theme={themeStore.theme}
                />

                <NumberInputField
                  label="Mandatory work"
                  value={row.gracePeriod}
                  onChange={(e) => handleMandatoryHrs(e, idx)}
                  placeholder="8"
                  unit="hours"
                  onIncrease={() => handleIncrement(idx, "gracePeriod", "fixed", 12, 0.5)}
                  onDecrease={() => handleDecrement(idx, "gracePeriod", "fixed", 0, 0.5)}
                  max={12}
                  min={0}
                  step={0.5}
                  width="140px"
                  theme={themeStore.theme}
                />

                <NumberInputField
                  label="Half Day"
                  value={row.lateByHours}
                  onChange={(e) => handleFixedLateBy(e, idx)}
                  placeholder="1"
                  unit="hours"
                  onIncrease={() => handleIncrement(idx, "lateByHours", "fixed", 8, 0.5)}
                  onDecrease={() => handleDecrement(idx, "lateByHours", "fixed", 0, 0.5)}
                  max={8}
                  min={0}
                  step={0.5}
                  theme={themeStore.theme}
                />
              </div>
            )}
            
            {/* Show message when "All" is selected */}
            {isAllSelected && (
              <div style={{
                marginTop: "12px",
                padding: "8px 12px",
                backgroundColor: themeStore.theme === "light" ? "rgba(74, 42, 82, 0.05)" : "rgba(102, 126, 234, 0.1)",
                borderRadius: "4px",
                border: `1px solid ${themeStore.theme === "light" ? "rgba(74, 42, 82, 0.1)" : "rgba(102, 126, 234, 0.2)"}`
              }}>
                <span style={{
                  fontSize: "12px",
                  color: themeStore.theme === "light" ? "#4a2a52" : "#667eea",
                  fontWeight: "500"
                }}>
                  Shift timing fields are hidden when "All" is selected in Week Off Days.
                </span>
              </div>
            )}
          </div>
        );
      })}
    </Col>
  </Row>
)}

// Update the JSX rendering for Flexible Shifts:
{shiftData.shiftType == "2" && (
  <Row className="mt-3">
    <Col sm="12">
      {flexibleData.map((row, idx) => {
        // Check if "All" is selected in Week Off Days
        const isAllSelected = hasAllWeekOffSelected(row.weekOffDays);
        
        return (
          <div key={idx} style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            padding: "12px",
            border: `1px solid ${themeStore.theme === "light" ? "rgba(74, 42, 82, 0.1)" : "rgba(255, 255, 255, 0.1)"}`,
            borderRadius: "6px",
            marginBottom: "12px",
            backgroundColor: themeStore.theme === "light" ? "rgba(74, 42, 82, 0.02)" : "rgba(255, 255, 255, 0.02)"
          }}>
            
            <div style={{
              display: "flex",
              alignItems: "flex-end",
              gap: "12px",
              flexWrap: "wrap"
            }}>
              <DayButtons 
                row={row} 
                idx={idx} 
                onDayClick={selectFlexibleDays} 
                onAddField={addFlexibleDataFields}
                type="flexible"
                theme={themeStore.theme}
              />
              
              {idx !== 0 && (
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  minWidth: "100px",
                  height: "34px",
                  marginBottom: "0"
                }}>
                  <div
                    onClick={() => {
                      const syntheticEvent = {
                        target: {
                          checked: !(row.weekOff === 1 || row.weekOff == "1")
                        }
                      };
                      handleCheckChange(syntheticEvent, idx, "flexible");
                    }}
                    style={{
                      width: "18px",
                      height: "18px",
                      border: `2px solid ${themeStore.theme === "light" ? "#4a2a52" : "#667eea"}`,
                      borderRadius: "3px",
                      backgroundColor: row.weekOff === 1 || row.weekOff == "1" 
                        ? (themeStore.theme === "light" ? "#4a2a52" : "#667eea") 
                        : "transparent",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.2s ease",
                      flexShrink: 0
                    }}
                  >
                    {(row.weekOff === 1 || row.weekOff == "1") && (
                      <span style={{
                        color: "#fff",
                        fontSize: "12px",
                        fontWeight: "bold",
                        lineHeight: "1"
                      }}>
                        ✓
                      </span>
                    )}
                  </div>
                  
                  <label 
                    onClick={() => {
                      const syntheticEvent = {
                        target: {
                          checked: !(row.weekOff === 1 || row.weekOff == "1")
                        }
                      };
                      handleCheckChange(syntheticEvent, idx, "flexible");
                    }}
                    style={{
                      fontSize: "12px",
                      fontWeight: "600",
                      color: themeStore.theme === "light" ? "#111" : "#fff",
                      cursor: "pointer",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      userSelect: "none",
                      whiteSpace: "nowrap"
                    }}
                  >
                    Week Off
                  </label>
                </div>
              )}
              
              {(row.weekOff === 1 || row.weekOff == "1") && idx !== 0 && (
                <div style={{ 
                  display: "flex",
                  alignItems: "flex-end",
                  gap: "10px",
                  flex: 1
                }}>
                  <WeekOffDaysSelector
                    row={row}
                    idx={idx}
                    type="flexible"
                    onChange={handleWeekOffDaysChange}
                    selectIs={selectIs}
                    customStyles={customStyles}
                    theme={themeStore.theme}
                  />
                </div>
              )}
            </div>
            
            {/* ========================================
                FLEXIBLE SHIFT FIELDS
                HIDDEN when "All" is selected in Week Off Days
                ======================================== */}
            {!isAllSelected && (
              <div style={{
                display: "flex",
                alignItems: "flex-end",
                gap: "12px",
                flexWrap: "wrap",
                marginTop: (row.weekOff === 1 || row.weekOff == "1") && idx !== 0 ? "12px" : "0"
              }}>
                <NumberInputField
                  label="Gross Hours"
                  value={row.grossHours}
                  onChange={(e) => handleMandatoryHrsFlexible(e, idx)}
                  placeholder="9"
                  unit="hours"
                  onIncrease={() => handleIncrement(idx, "grossHours", "flexible", 24, 0.5)}
                  onDecrease={() => handleDecrement(idx, "grossHours", "flexible", 0, 0.5)}
                  max={24}
                  min={0}
                  step={0.5}
                  theme={themeStore.theme}
                />
                
                <NumberInputField
                  label="Break Duration"
                  value={row.breakDuration}
                  onChange={(e) => handleBreakDurationFlexible(e, idx)}
                  placeholder="120"
                  unit="mins"
                  onIncrease={() => handleIncrement(idx, "breakDuration", "flexible", 480, 15)}
                  onDecrease={() => handleDecrement(idx, "breakDuration", "flexible", 0, 15)}
                  max={480}
                  min={0}
                  step={15}
                  theme={themeStore.theme}
                />
                
                <NumberInputField
                  label="Half Day"
                  value={row.lateByHours}
                  onChange={(e) => handleFlexibleLateBy(e, idx)}
                  placeholder="1"
                  unit="hours"
                  onIncrease={() => handleIncrement(idx, "lateByHours", "flexible", 8, 0.5)}
                  onDecrease={() => handleDecrement(idx, "lateByHours", "flexible", 0, 0.5)}
                  max={8}
                  min={0}
                  step={0.5}
                  theme={themeStore.theme}
                />
              </div>
            )}
            
            {/* Show message when "All" is selected */}
            {isAllSelected && (
              <div style={{
                marginTop: "12px",
                padding: "8px 12px",
                backgroundColor: themeStore.theme === "light" ? "rgba(74, 42, 82, 0.05)" : "rgba(102, 126, 234, 0.1)",
                borderRadius: "4px",
                border: `1px solid ${themeStore.theme === "light" ? "rgba(74, 42, 82, 0.1)" : "rgba(102, 126, 234, 0.2)"}`
              }}>
                <span style={{
                  fontSize: "12px",
                  color: themeStore.theme === "light" ? "#4a2a52" : "#667eea",
                  fontWeight: "500"
                }}>
                  Flexible shift fields are hidden when "All" is selected in Week Off Days.
                </span>
              </div>
            )}
          </div>
        );
      })}
    </Col>
  </Row>
)}