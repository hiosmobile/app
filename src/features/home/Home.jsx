// The home page, as live tiles or as cards. useHomeLayout.js looks after what
// is on it, and the liveTiles and cards folders draw it.
import { useLayoutEffect, useState } from "react";
import { useNavigate, useNavigationType } from "react-router-dom";
import { useAuth } from "../../shared/AuthContext";
import FabMenu from "../../design/FabMenu";
import { RippleButton } from "../../design/HiMaterial";
import AddWidgetModal from "./AddWidgetModal";
import ModeModal from "./ModeModal";
import CardBoard from "./cards/CardBoard";
import CardsHeader from "./cards/CardsHeader";
import { useCardSlide } from "./cards/useCardSlide";
import { WIDGET_REGISTRY } from "./homeLayout";
import EditBar from "./liveTiles/EditBar";
import LayoutTip from "./liveTiles/LayoutTip";
import LiveTileBoard from "./liveTiles/LiveTileBoard";
import {
  cameFromTile,
  closeToTile,
  forgetTile,
  openTile,
} from "./liveTiles/openTile";
import { useHomeLayout } from "./useHomeLayout";

export default function Home() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Going back shrinks the page into its tile. Tapping Home starts afresh.
  const isBack = useNavigationType() === "POP";
  const [isReturning] = useState(() => isBack && cameFromTile());
  useLayoutEffect(() => {
    if (isReturning) closeToTile();
    else forgetTile();
  }, [isReturning]);

  const cardSlide = useCardSlide();
  const layout = useHomeLayout(currentUser, cardSlide.remember);
  const { isTileMode, availableToAdd } = layout;

  const [isEditing, setIsEditing] = useState(false);
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [openModal, setOpenModal] = useState(null); // "mode" or "add"
  const closeModal = () => setOpenModal(null);

  const openApp = (id) => {
    // The greeting tile has nothing to open
    if (isEditing || id === "greeting") return;
    const { path, icon } = WIDGET_REGISTRY[id];
    openTile(id, icon, () => navigate(path, { state: { from: id } }));
  };

  const editActions = {
    onMode: () => setOpenModal("mode"),
    onAdd: () => setOpenModal("add"),
    onReset: layout.resetLayout,
    onDone: () => setIsEditing(false),
  };

  return (
    <>
      <main
        className={`container mt-4 mb-5 ${isReturning ? "hios-no-entrance" : ""}`}
      >
        {isTileMode ? (
          <>
            {/* The greeting is a tile here; screen readers still get a heading */}
            <h1 className="visually-hidden">dashboard</h1>
            <div className="position-relative">
              <LiveTileBoard
                layouts={layout.liveTileLayouts}
                editMode={isEditing}
                tileOpacity={layout.tileOpacity}
                onStartEdit={() => setIsEditing(true)}
                onEndEdit={() => setIsEditing(false)}
                currentUser={currentUser}
                userProfile={layout.userProfile}
                canAddMore={availableToAdd.length > 0}
                onOpenApp={openApp}
                onUpdateTiles={layout.saveTiles}
                onRemoveTile={layout.removeWidget}
                onOpenAddModal={editActions.onAdd}
              />
              {layout.showLayoutTip && !isEditing && (
                <LayoutTip
                  onKeep={() => layout.changeMode("compact-tiles")}
                  onSwitch={() => layout.changeMode("comfortable")}
                />
              )}
            </div>
          </>
        ) : (
          <>
            <CardsHeader
              name={currentUser?.displayName?.split(" ")[0] || "HiOSMobile User"}
              isEditing={isEditing}
              canAdd={availableToAdd.length}
              {...editActions}
            />
            <CardBoard
              widgets={layout.widgets}
              isEditing={isEditing}
              cardSlide={cardSlide}
              onOpen={openApp}
              onAdd={editActions.onAdd}
              onRemove={layout.removeWidget}
              onReorder={layout.reorderWidgets}
            />
          </>
        )}
      </main>

      {/* Live tiles are edited from the tiles and the greeting, so no FAB */}
      {isTileMode && isEditing && (
        <EditBar canAdd={availableToAdd.length > 0} {...editActions} />
      )}

      {!isTileMode && (
        <RippleButton
          className="fab shadow-lg"
          onClick={() => (isEditing ? setIsEditing(false) : setIsFabOpen(true))}
        >
          <span className="material-symbols-sharp fs-4">
            {isEditing ? "check" : "tune"}
          </span>
        </RippleButton>
      )}

      <FabMenu
        isOpen={isFabOpen}
        onClose={() => setIsFabOpen(false)}
        onEditDashboard={() => setIsEditing(true)}
      />

      <ModeModal
        isOpen={openModal === "mode"}
        onClose={closeModal}
        mode={layout.dashboardMode}
        onChange={layout.changeMode}
        opacity={layout.tileOpacity}
        onOpacity={layout.changeTileOpacity}
      />

      <AddWidgetModal
        isOpen={openModal === "add"}
        onClose={closeModal}
        widgets={availableToAdd}
        onAdd={(id) => {
          layout.addWidget(id);
          closeModal();
        }}
      />
    </>
  );
}
