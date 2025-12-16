const renderField = (field, index) => {
    switch (field.type) {
      case 'text':
        return (
          <input
            type="text"
            value={field.value}
            onChange={(e) => handleInputChange(index, e)}
          />
        );
      case 'dropdown':
      case 'multi-choice':
      case 'checkbox':
        return (
          <div>
            {editingFieldIndex === index ? (
              <div>
                <input
                  type="text"
                  value={editingOptions}
                  onChange={(e) => setEditingOptions(e.target.value)}
                  placeholder="Enter options (comma separated)"
                />
                <button className="edit-options-button" onClick={() => saveFieldOptions(index)}>
                  Save
                </button>
                <button className="edit-options-button" onClick={() => setEditingFieldIndex(null)}>
                  Cancel
                </button>
              </div>
            ) : (
              <div>
                {field.options.map((option, i) => (
                  <div key={i} className={field.type === 'checkbox' ? 'checkbox-option' : 'radio-option'}>
                    <input
                      type={field.type === 'checkbox' ? 'checkbox' : 'radio'}
                      name={field.label}
                      value={option}
                      checked={
                        field.type === 'checkbox'
                          ? field.value.includes(option)
                          : field.value === option
                      }
                      onChange={(e) => handleInputChange(index, e)}
                    />
                    {option}
                  </div>
                ))}
                <button className="edit-options-button" onClick={() => startEditingOptions(index)}>
                  Edit Options
                </button>
              </div>
            )}
          </div>
        );
      case 'file-upload':
        return (
          <input
            type="file"
            onChange={(e) => handleFileUpload(index, e)}
          />
        );
      case 'linear-scale':
        return (
          <div className="linear-scale">
            <span>{field.min}</span>
            <input
              type="range"
              min={field.min}
              max={field.max}
              value={field.value}
              onChange={(e) => handleInputChange(index, e)}
            />
            <span>{field.max}</span>
          </div>
        );
      case 'rating':
        return (
          <div className="rating-stars">
            {[...Array(field.max)].map((_, i) => (
              <span
                key={i}
                onClick={() => handleInputChange(index, { target: { value: i + 1 } })}
                className={field.value > i ? 'active' : ''}
              >
                ★
              </span>
            ))}
          </div>
        );
      case 'multiple-grid-choice':
      case 'tick-box-grid':
        return (
          <table className="grid-table">
            <thead>
              <tr>
                <th></th>
                {field.columns.map((column, i) => (
                  <th key={i}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {field.rows.map((row, i) => (
                <tr key={i}>
                  <td>{row}</td>
                  {field.columns.map((column, j) => (
                    <td key={j}>
                      {field.type === 'multiple-grid-choice' ? (
                        <input
                          type="radio"
                          name={row}
                          onChange={(e) => handleInputChange(index, e)}
                        />
                      ) : (
                        <input
                          type="checkbox"
                          onChange={(e) => handleInputChange(index, e)}
                        />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'date':
        return (
          <input
            type="date"
            value={field.value}
            onChange={(e) => handleInputChange(index, e)}
          />
        );
      case 'time':
        return (
          <input
            type="time"
            value={field.value}
            onChange={(e) => handleInputChange(index, e)}
          />
        );
      default:
        return null;
    }
  };


  export { renderField }