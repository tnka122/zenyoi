defmodule Zenyoi.Palette do
  @moduledoc """
  Looks up theme colors and checks their contrast.
  """

  @type color :: %{name: atom(), hex: String.t(), lightness: float()}

  @min_contrast 4.5
  @colors [
    %{name: :blue, hex: "#7dbae3", lightness: 72.8},
    %{name: :green, hex: "#91be8e", lightness: 72.9},
    %{name: :red, hex: "#d47a7a", lightness: 61.1}
  ]

  # Returns `{:ok, color}` when the name is known.
  @spec fetch(atom()) :: {:ok, color()} | {:error, :not_found}
  def fetch(name) when is_atom(name) do
    case Enum.find(@colors, &(&1.name == name)) do
      nil -> {:error, :not_found}
      color -> {:ok, color}
    end
  end

  @spec readable?(color(), float()) :: boolean()
  def readable?(%{lightness: l}, background \\ 15.1) do
    ratio(l, background) >= @min_contrast
  end

  def describe(names) do
    names
    |> Enum.map(fn name -> {name, fetch(name)} end)
    |> Enum.filter(&match?({_, {:ok, _}}, &1))
    |> Map.new(fn {name, {:ok, %{hex: hex}}} -> {name, "#{name}: #{hex}"} end)
  end

  defp ratio(a, b), do: (max(a, b) + 5) / (min(a, b) + 5)
end
