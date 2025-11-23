import React, { useState, useEffect } from "react";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Card,
  CardContent,
  Typography,
  Checkbox,
  Tooltip,
  ThemeProvider,
  createTheme,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Fab,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import data from "./path.json";

const theme = createTheme();

const colors = ["#f8fbff", "#fff8f8", "#f8fff8", "#fffef8", "#f9f8ff"];

const getSubObjFromPath = (p: string, data: any) => {
  let obj = data;
  if (p === "") return obj;
  const keys = p.split(".");
  for (const k of keys) {
    obj = obj[k];
  }
  return obj;
};

const collectAllCheckboxKeys = (
  obj: any,
  currentPath: string = ""
): string[] => {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = currentPath ? `${currentPath}.${k}` : k;
    if (typeof v === "string") {
      keys.push(full);
    } else if (Array.isArray(v)) {
      // Skip arrays for now
    } else if (typeof v === "object" && v !== null) {
      keys.push(full); // accordion checkbox
      keys.push(...collectAllCheckboxKeys(v, full));
    }
  }
  return keys;
};

function NestedRenderer({
  input,
  level,
  checkedItems,
  handleCheckboxChange,
  path = "",
}: {
  input: any;
  level: number;
  checkedItems: Record<string, boolean>;
  handleCheckboxChange: (id: string, checked: boolean) => void;
  path?: string;
}) {
  const bgColor = colors[level % colors.length];
  const typographyColor = level % 2 === 0 ? "textPrimary" : "textSecondary";

  if (typeof input === "string") {
    const isUrl = input.startsWith("http");
    const cardWidth = isUrl ? 120 : 200;
    const cardBg = isUrl ? "white" : bgColor;
    const elevation = isUrl ? 3 : 0;
    const textColor = isUrl ? "black" : typographyColor;
    return (
      <Tooltip title={input}>
        <Card
          elevation={elevation}
          sx={{
            width: cardWidth,
            height: cardWidth,
            background: cardBg,
            margin: "0px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <CardContent
            sx={{
              textAlign: "center",
              flex: 1,
              display: "flex",
              alignItems: "center",
              wordBreak: "break-word",
            }}
          >
            <Typography
              onClick={isUrl ? () => window.open(input) : undefined}
              sx={{
                cursor: isUrl ? "pointer" : "default",
                wordBreak: "break-word",
                display: "-webkit-box",
                WebkitLineClamp: 3,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                fontSize: 12,
              }}
              variant="body1"
              color={textColor}
            >
              {input.length > 25 ? input.slice(0, 25) + "..." : input}
            </Typography>
          </CardContent>
        </Card>
      </Tooltip>
    );
  }

  if (Array.isArray(input)) {
    return (
      <div
        style={{
          background: bgColor,
          padding: "20px",
          margin: "10px",
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          border: "1px solid #e0e0e0",
        }}
      >
        {input.map((item, index) => (
          <NestedRenderer
            key={index}
            input={item}
            level={level + 1}
            checkedItems={checkedItems}
            handleCheckboxChange={handleCheckboxChange}
          />
        ))}
      </div>
    );
  }

  if (typeof input === "object" && input !== null) {
    const hasOnlyCards = Object.values(input).every(
      (v) => typeof v === "string"
    );
    const baseStyle: React.CSSProperties = {
      background: level === 0 ? "transparent" : bgColor,
      margin: level === 0 ? "0" : "10px",
      border: level === 0 ? "none" : "1px solid #e0e0e0",
      padding: level === 0 ? "0" : "20px",
      display: "flex",
      flexDirection: "column",
      gap: "10px",
    };
    const flexStyle: React.CSSProperties = {
      ...baseStyle,
      display: "flex",
      flexWrap: "wrap",
      border: level === 0 ? "none" : "1px solid #e0e0e0",
      padding: level === 0 ? "0" : "20px",
      gap: "10px",
    };
    const containerStyle = hasOnlyCards ? flexStyle : baseStyle;
    const stringEntries = Object.entries(input).filter(
      ([, value]) => typeof value === "string"
    ) as [string, string][];
    const otherEntries = Object.entries(input).filter(
      ([, value]) => typeof value !== "string"
    ) as [string, unknown][];

    return (
      <div style={containerStyle}>
        {stringEntries.length > 0 && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              marginBottom: "10px",
            }}
          >
            {stringEntries.map(([key, value]) => {
              const isUrl = value.startsWith("http");
              const fullPath = path ? `${path}.${key}` : key;
              return (
                <Tooltip title={key} key={key}>
                  <Card
                    elevation={3}
                    sx={{
                      width: 120,
                      height: 120,
                      backgroundColor: "white",
                      margin: "0px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                    }}
                  >
                    <CardContent
                      sx={{
                        textAlign: "center",
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        wordBreak: "break-word",
                        position: "relative",
                      }}
                    >
                      <Typography
                        onClick={isUrl ? () => window.open(value) : undefined}
                        sx={{
                          cursor: isUrl ? "pointer" : "default",
                          wordBreak: "break-word",
                          display: "-webkit-box",
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          marginTop: 4,
                          fontSize: 12,
                        }}
                        variant="body1"
                        color="black"
                        dangerouslySetInnerHTML={{
                          __html: key.replace(
                            "❤︎",
                            "<span style='color: red;'>❤︎</span>"
                          ),
                        }}
                      ></Typography>
                      <Checkbox
                        checked={checkedItems[fullPath] ?? false}
                        onChange={(e, checked) => {
                          e.stopPropagation();
                          handleCheckboxChange(fullPath, checked);
                        }}
                        sx={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          margin: 1,
                        }}
                      />
                    </CardContent>
                  </Card>
                </Tooltip>
              );
            })}
          </div>
        )}
        {otherEntries.map(([key, value]) => {
          const accordionBg = level === 0 ? "white" : "black";
          const accordionText = level === 0 ? "black" : "white";
          const accordionPath = path ? `${path}.${key}` : key;
          return (
            <Accordion key={key} sx={{ background: accordionBg }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Checkbox
                  checked={checkedItems[accordionPath] ?? false}
                  onChange={(__e, checked) => {
                    handleCheckboxChange(accordionPath, checked);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    margin: 1,
                    color: accordionBg === "black" ? "white" : "black",
                    "&.Mui-checked": {
                      color: accordionBg === "black" ? "white" : "primary.main",
                    },
                  }}
                />
                <Typography
                  variant="h6"
                  color={accordionText}
                  sx={{ marginLeft: 4 }}
                >
                  {key}
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <NestedRenderer
                  input={value}
                  level={level + 1}
                  checkedItems={checkedItems}
                  handleCheckboxChange={handleCheckboxChange}
                  path={accordionPath}
                />
              </AccordionDetails>
            </Accordion>
          );
        })}
      </div>
    );
  }

  return null;
}

function App() {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState<{ id: string; text: string }[]>([]);
  const [notesOpen, setNotesOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<{
    id: string;
    text: string;
  } | null>(null);
  const [newNote, setNewNote] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("checkedItems");
    if (saved) {
      setCheckedItems(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("notes");
    if (saved) {
      setNotes(JSON.parse(saved));
    }
  }, []);

  const handleCheckboxChange = (id: string, checked: boolean) => {
    const newChecked = { ...checkedItems };
    newChecked[id] = checked;
    const subObj = getSubObjFromPath(id, dataWithoutAlerts);
    if (typeof subObj === "object" && subObj !== null) {
      const descendantKeys = collectAllCheckboxKeys(subObj).map((k) =>
        id ? `${id}.${k}` : k
      );
      for (const d of descendantKeys) {
        newChecked[d] = checked;
      }
    }
    setCheckedItems(newChecked);
    localStorage.setItem("checkedItems", JSON.stringify(newChecked));
  };

  const addNote = () => {
    if (newNote.trim()) {
      const id = Date.now().toString();
      const newNotes = [...notes, { id, text: newNote.trim() }];
      setNotes(newNotes);
      localStorage.setItem("notes", JSON.stringify(newNotes));
      setNewNote("");
    }
  };

  const updateNote = (id: string, text: string) => {
    const newNotes = notes.map((n) => (n.id === id ? { ...n, text } : n));
    setNotes(newNotes);
    localStorage.setItem("notes", JSON.stringify(newNotes));
    setEditingNote(null);
  };

  const deleteNote = (id: string) => {
    const newNotes = notes.filter((n) => n.id !== id);
    setNotes(newNotes);
    localStorage.setItem("notes", JSON.stringify(newNotes));
  };

  const { Alerts, ...dataWithoutAlerts } = data;
  const alertsText = Alerts
    ? Alerts.flat().join("   |   ")
    : "No alerts available";
  const alerts = `${alertsText}   |   `.repeat(10);

  return (
    <ThemeProvider theme={theme}>
      <div
        style={{
          padding: "20px",
          paddingBottom: "60px",
          backgroundColor: "#E0F6FF",
          minHeight: "100vh",
        }}
      >
        <Typography variant="h4" gutterBottom>
          Path Learning Links
        </Typography>
        <NestedRenderer
          input={dataWithoutAlerts}
          level={0}
          checkedItems={checkedItems}
          handleCheckboxChange={handleCheckboxChange}
        />
      </div>
      <Fab
        color="primary"
        aria-label="notes"
        size="small"
        sx={{ position: "fixed", top: 16, right: 16 }}
        onClick={() => setNotesOpen(true)}
      >
        <AddIcon />
      </Fab>
      <Dialog
        open={notesOpen}
        onClose={() => setNotesOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          Notes
          <IconButton
            aria-label="close"
            onClick={() => setNotesOpen(false)}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <List>
            {notes.map((note) => (
              <ListItem key={note.id} divider>
                {editingNote && editingNote.id === note.id ? (
                  <>
                    <TextField
                      fullWidth
                      value={editingNote.text}
                      onChange={(e) =>
                        setEditingNote({ ...editingNote, text: e.target.value })
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          updateNote(note.id, editingNote.text);
                        }
                        if (e.key === "Escape") {
                          setEditingNote(null);
                        }
                      }}
                    />
                    <ListItemSecondaryAction>
                      <IconButton
                        onClick={() => updateNote(note.id, editingNote.text)}
                      >
                        <AddIcon />
                      </IconButton>
                      <IconButton onClick={() => setEditingNote(null)}>
                        <CloseIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </>
                ) : (
                  <>
                    <ListItemText primary={note.text} />
                    <ListItemSecondaryAction>
                      <IconButton onClick={() => setEditingNote(note)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton onClick={() => deleteNote(note.id)}>
                        <DeleteIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </>
                )}
              </ListItem>
            ))}
          </List>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Add new note..."
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addNote();
              }
            }}
            sx={{ mt: 2 }}
          />
        </DialogContent>
      </Dialog>
      {alerts && (
        <div
          style={{
            position: "fixed",
            bottom: 0,
            width: "100%",
            height: "40px",
            background: "#f0f0f0",
            overflow: "hidden",
            whiteSpace: "nowrap",
            display: "flex",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <style>
            {`@keyframes scroll {
              0% { transform: translateX(100%); }
              100% { transform: translateX(-100%); }
            }`}
          </style>
          <div
            style={{
              animation: "scroll 60s linear infinite",
              fontSize: "14px",
              color: "black",
              padding: "0 20px",
            }}
          >
            {alerts}
          </div>
        </div>
      )}
    </ThemeProvider>
  );
}

export default App;
