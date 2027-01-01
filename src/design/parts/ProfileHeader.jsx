// The photo, name and shortcuts at the top of the profile page
import "../profileHeader.css";
import { RippleButton } from "./Buttons";
import { Card } from "./Cards";

const initials = (name) =>
  (name || "HiOSMobile User")
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .filter((_, i, all) => i === 0 || i === all.length - 1)
    .join("")
    .toUpperCase();

// `actions` are the small tiles underneath: { icon, text, onClick }
export const ProfileHeader = ({
  name,
  email,
  photoURL,
  onPfpClick,
  isUploading,
  actions = [],
  className = "",
}) => {
  const photo = photoURL ? (
    <img src={photoURL} alt="" style={{ opacity: isUploading ? 0.5 : 1 }} />
  ) : (
    <strong aria-hidden="true">{initials(name)}</strong>
  );

  return (
    <Card className={className}>
      <div className="hios-profile">
        {onPfpClick ? (
          <button
            type="button"
            className="hios-profile-photo"
            aria-label="Change your picture"
            onClick={onPfpClick}
          >
            {photo}
            <span className="material-symbols-sharp" aria-hidden="true">
              {isUploading ? "sync" : "edit"}
            </span>
          </button>
        ) : (
          <div className="hios-profile-photo">{photo}</div>
        )}
        <div className="hios-profile-name">
          <h2>{name || "HiOSMobile User"}</h2>
          <p>{email}</p>
        </div>
      </div>

      {actions.length > 0 && (
        <div className="hios-profile-actions">
          {actions.map(({ icon, text, onClick }) => (
            <RippleButton key={text} type="button" onClick={onClick}>
              <span className="material-symbols-sharp" aria-hidden="true">
                {icon}
              </span>
              {text}
            </RippleButton>
          ))}
        </div>
      )}
    </Card>
  );
};
