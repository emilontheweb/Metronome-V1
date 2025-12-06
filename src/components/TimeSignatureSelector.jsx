export function TimeSignatureSelector({ value, onChange, options}) {
    return (
        <div className="time-signature">
            <label>Time signature: </label>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
            >
                {options.map((opt) => (
                    <option 
                        key={opt.id} 
                        value={opt.id}>
                            {opt.label}
                    </option>
                ))}
            </select>
        </div>
    );
}