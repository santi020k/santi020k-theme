# Shared by shell startup and the CLI; never bootstrap an audit from unchecked fpath.
santi020k_trusted_completion_path() {
  emulate -L zsh
  zmodload -F zsh/stat b:zstat || return 1
  local candidate=$1 ancestor
  local -A metadata
  for ancestor in "${candidate:a}" "${candidate:A}"; do
    while true; do
      if ! zstat -H metadata -- "$ancestor" 2>/dev/null; then
        print -r -- "Cannot inspect $ancestor"
        return 1
      fi
      if ! (( (metadata[uid] == 0 || metadata[uid] == EUID) && !(metadata[mode] & 8#22) )); then
        printf 'Untrusted ancestor: %s (owner=%s, mode=%o)\n' "$ancestor" "$metadata[uid]" "$metadata[mode]"
        return 1
      fi
      [[ "$ancestor" == / ]] && break
      ancestor=${ancestor:h}
    done
  done
}

santi020k_load_completion_functions() {
  emulate -L zsh
  local name directory candidate reason implementation
  local -a rejected
  for name in compaudit compinit; do
    candidate=''
    for directory in "${fpath[@]}"; do
      [[ -f "$directory/$name" ]] || continue
      # Resolve once, then validate and load that exact target. Never reopen a
      # file symlink through an intermediate directory that was not checked.
      implementation="$directory/$name"
      implementation=${implementation:A}
      # Absolute autoload registers the target basename, not the symlink name.
      if [[ "${implementation:t}" != "$name" ]]; then
        rejected+=("Resolved function name mismatch: $directory/$name -> $implementation")
        continue
      fi
      if reason=$(santi020k_trusted_completion_path "$implementation"); then
        candidate=$implementation
        break
      fi
      rejected+=("$reason")
    done
    if [[ -z "$candidate" ]]; then
      print -u2 -- "Santi020k Terminal: no trusted Zsh $name implementation found; completions were not initialized."
      print -ru2 -- "Searched fpath: ${(j.:.)fpath}"
      (( ${#rejected} )) && print -rlu2 -- "${rejected[@]}"
      return 1
    fi
    # Pin the checked source file, ignoring any previously registered implementation.
    unfunction "$name" 2>/dev/null || true
    autoload -Uz "$candidate"
    autoload +X "$name" || return 1
  done
}

santi020k_initialize_completions() {
  emulate -L zsh
  santi020k_load_completion_functions || return 1
  local insecure directory entry unsafe lexical resolved
  local -a secure_fpath
  if insecure=$(compaudit 2>/dev/null); then
    compinit -d "${ZDOTDIR:-$HOME}/.zcompdump"
  else
    print -u2 'Santi020k Terminal: insecure completion paths excluded. Run santi020k-terminal doctor --fix to review permissions.'
    for entry in "${fpath[@]}"; do
      unsafe=0
      lexical=${entry:a}
      resolved=${entry:A}
      for directory in "${(@f)insecure}"; do
        # Resolving a symlink must not erase its insecure lexical parent.
        if [[ "$lexical" == "${directory:a}" || "$lexical" == "${directory:a}/"* || "$resolved" == "${directory:A}" || "$resolved" == "${directory:A}/"* ]]; then
          unsafe=1
          break
        fi
      done
      (( unsafe )) || secure_fpath+=("$entry")
    done
    fpath=("${secure_fpath[@]}")
    # Keep file-level checks and never load a cache from the unfiltered paths.
    compinit -i -D
  fi
}
